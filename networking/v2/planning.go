package networkingv2

import (
	"context"
	"sort"

	pb "github.com/app-net-interface/awi-grpc/pb/networking/v2"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
	"google.golang.org/protobuf/proto"
)

const maxPlannedLinks = 256

func (s *server) PlanNetworkConnection(ctx context.Context, req *pb.PlanNetworkConnectionRequest) (*pb.Plan, error) {
	if !validDirection(req.GetDirection()) {
		return nil, status.Error(codes.InvalidArgument, "routing direction is required")
	}
	limit := req.GetMaxPairs()
	if limit > maxPlannedLinks {
		return nil, status.Errorf(codes.InvalidArgument, "max_pairs cannot exceed %d", maxPlannedLinks)
	}
	if limit == 0 && (isAll(req.GetSource().GetCardinality()) || isAll(req.GetDestination().GetCardinality())) {
		return nil, status.Error(codes.InvalidArgument, "max_pairs is required for ALL_MATCHES")
	}
	if limit == 0 {
		limit = 1
	}
	i, err := s.inventory(ctx, req.GetWorkspaceId())
	if err != nil {
		return nil, err
	}
	sources, err := i.resolveDomains(req.GetSource())
	if err != nil {
		return nil, err
	}
	destinations, err := i.resolveDomains(req.GetDestination())
	if err != nil {
		return nil, err
	}
	if len(sources) > int(limit)/len(destinations) {
		return nil, status.Error(codes.FailedPrecondition, "resolved pairs exceed max_pairs")
	}
	plan := &pb.Plan{InventoryRevision: i.Revision, Kind: pb.PlanKind_PLAN_KIND_NETWORK_CONNECTION}
	seen := make(map[[2]string]bool)
	for _, source := range sources {
		for _, destination := range destinations {
			if source.Id == destination.Id {
				return nil, status.Error(codes.FailedPrecondition, "a network domain cannot connect to itself")
			}
			pair := [2]string{source.Id, destination.Id}
			if req.GetDirection() == pb.RoutingDirection_ROUTING_DIRECTION_BIDIRECTIONAL && pair[0] > pair[1] {
				pair[0], pair[1] = pair[1], pair[0]
			}
			if seen[pair] {
				return nil, status.Error(codes.FailedPrecondition, "selectors resolve the same bidirectional link more than once")
			}
			seen[pair] = true
			plan.Links = append(plan.Links, &pb.PlannedLink{
				Link:   &pb.NetworkLink{SourceDomainId: source.Id, DestinationDomainId: destination.Id, Direction: req.GetDirection()},
				Source: source, Destination: destination,
			})
		}
	}
	return s.assess(ctx, req.GetWorkspaceId(), plan)
}

func (s *server) PlanApplicationConnection(ctx context.Context, req *pb.PlanApplicationConnectionRequest) (*pb.Plan, error) {
	i, err := s.inventory(ctx, req.GetWorkspaceId())
	if err != nil {
		return nil, err
	}
	links, err := i.existingLinks(req.GetLinkIds())
	if err != nil {
		return nil, err
	}
	policy, err := i.accessPolicy(req.GetAccessPolicy())
	if err != nil {
		return nil, err
	}
	slo, err := i.networkSLO(req.GetNetworkSlo())
	if err != nil {
		return nil, err
	}
	workloads, err := i.workloadIndex()
	if err != nil {
		return nil, err
	}
	total := 0
	for _, link := range links {
		link.SourceWorkloads, err = resolveWorkloads(workloads[link.Link.SourceDomainId], req.GetSource())
		if err != nil {
			return nil, err
		}
		link.DestinationWorkloads, err = resolveWorkloads(workloads[link.Link.DestinationDomainId], req.GetDestination())
		if err != nil {
			return nil, err
		}
		total += len(link.SourceWorkloads) + len(link.DestinationWorkloads)
		if total > 4096 {
			return nil, status.Error(codes.ResourceExhausted, "plan exceeds 4096 workload matches")
		}
	}
	return s.assess(ctx, req.GetWorkspaceId(), &pb.Plan{
		InventoryRevision: i.Revision, Kind: pb.PlanKind_PLAN_KIND_APPLICATION_CONNECTION,
		Links: links, AccessPolicy: policy, NetworkSlo: slo,
	})
}

func (s *server) PlanDisconnect(ctx context.Context, req *pb.PlanDisconnectRequest) (*pb.Plan, error) {
	i, err := s.inventory(ctx, req.GetWorkspaceId())
	if err != nil {
		return nil, err
	}
	links, err := i.existingLinks(req.GetLinkIds())
	if err != nil {
		return nil, err
	}
	return s.assess(ctx, req.GetWorkspaceId(), &pb.Plan{
		InventoryRevision: i.Revision, Kind: pb.PlanKind_PLAN_KIND_DISCONNECT, Links: links,
	})
}

func (i *inventory) existingLinks(ids []string) ([]*pb.PlannedLink, error) {
	if len(ids) == 0 || len(ids) > maxPlannedLinks {
		return nil, status.Errorf(codes.InvalidArgument, "select between 1 and %d link IDs", maxPlannedLinks)
	}
	indexed := make(map[string]*pb.NetworkLink, len(i.Links))
	for _, link := range i.Links {
		if !isIdentifier(link.GetId()) || indexed[link.GetId()] != nil || !isIdentifier(link.GetConnectionId()) ||
			!validDirection(link.GetDirection()) || link.GetSourceDomainId() == link.GetDestinationDomainId() {
			return nil, status.Error(codes.Internal, "backend returned invalid or duplicate network links")
		}
		indexed[link.Id] = link
	}
	seen := make(map[string]bool, len(ids))
	var planned []*pb.PlannedLink
	for _, id := range ids {
		if !isIdentifier(id) || seen[id] {
			return nil, status.Error(codes.InvalidArgument, "link IDs must be nonempty and unique")
		}
		seen[id] = true
		link := indexed[id]
		if link == nil {
			return nil, status.Error(codes.NotFound, "network link not found in this workspace")
		}
		source, destination := i.domains[link.SourceDomainId], i.domains[link.DestinationDomainId]
		if source == nil || destination == nil {
			return nil, status.Error(codes.FailedPrecondition, "link endpoints are missing from workspace inventory")
		}
		planned = append(planned, &pb.PlannedLink{Link: link, Source: source, Destination: destination})
	}
	return planned, nil
}

func (s *server) assess(ctx context.Context, workspaceID string, plan *pb.Plan) (*pb.Plan, error) {
	assessments, err := s.backend.Assess(ctx, workspaceID, proto.Clone(plan).(*pb.Plan))
	if err != nil {
		return nil, backendError(err, "plan assessment unavailable")
	}
	if len(assessments) != len(plan.Links) {
		return nil, status.Error(codes.Internal, "backend must assess every planned link")
	}
	response := proto.Clone(plan).(*pb.Plan)
	for index, assessment := range assessments {
		if !assessment.Supported {
			return nil, status.Errorf(codes.FailedPrecondition, "link %d is unsupported: %s", index+1, assessment.Reason)
		}
		if plan.NetworkSlo == nil {
			continue
		}
		switch assessment.SLOResult {
		case pb.SloResult_SLO_RESULT_MET, pb.SloResult_SLO_RESULT_UNMET, pb.SloResult_SLO_RESULT_UNVERIFIED:
		default:
			return nil, status.Error(codes.Internal, "backend must report the requested SLO result")
		}
		if plan.NetworkSlo.Enforcement == pb.SloEnforcement_SLO_ENFORCEMENT_HARD && assessment.SLOResult != pb.SloResult_SLO_RESULT_MET {
			return nil, status.Errorf(codes.FailedPrecondition, "link %d cannot meet the hard SLO: %s", index+1, assessment.SLOResult)
		}
		response.Links[index].SloResult = assessment.SLOResult
	}
	return response, nil
}

func validDirection(direction pb.RoutingDirection) bool {
	return direction == pb.RoutingDirection_ROUTING_DIRECTION_SOURCE_TO_DESTINATION || direction == pb.RoutingDirection_ROUTING_DIRECTION_BIDIRECTIONAL
}

func isAll(cardinality pb.Cardinality) bool {
	return cardinality == pb.Cardinality_CARDINALITY_ALL_MATCHES
}

func validPolicyRef(ref *pb.PolicyRevisionRef) bool {
	return isIdentifier(ref.GetPolicyId()) && ref.GetRevision() > 0
}

func (i *inventory) accessPolicy(ref *pb.PolicyRevisionRef) (*pb.AccessPolicyRevision, error) {
	if !validPolicyRef(ref) {
		return nil, status.Error(codes.InvalidArgument, "a pinned access policy revision is required")
	}
	var matched *pb.AccessPolicyRevision
	for _, candidate := range i.AccessPolicies {
		if candidate.GetRef().GetPolicyId() != ref.PolicyId || candidate.GetRef().GetRevision() != ref.Revision {
			continue
		}
		if matched != nil {
			return nil, status.Error(codes.Internal, "backend returned duplicate access policy revisions")
		}
		matched = candidate
	}
	if matched == nil {
		return nil, status.Error(codes.NotFound, "access policy revision not found")
	}
	if !validAction(matched.DefaultAction) {
		return nil, status.Error(codes.FailedPrecondition, "access policy must specify a default action")
	}
	priorities := make(map[uint32]bool, len(matched.Rules))
	for _, rule := range matched.Rules {
		if !validAction(rule.GetAction()) || priorities[rule.GetPriority()] || rule.GetIpProtocol() > 255 {
			return nil, status.Error(codes.FailedPrecondition, "access policy requires valid actions, protocols, and unique priorities")
		}
		priorities[rule.Priority] = true
		for _, port := range rule.Ports {
			protocol := rule.GetIpProtocol()
			if (protocol != 6 && protocol != 17 && protocol != 132) || port.GetFirst() == 0 || port.GetLast() > 65535 || port.GetLast() < port.GetFirst() {
				return nil, status.Error(codes.FailedPrecondition, "port ranges require TCP, UDP, or SCTP and ordered ports from 1 to 65535")
			}
		}
	}
	ordered := proto.Clone(matched).(*pb.AccessPolicyRevision)
	sort.Slice(ordered.Rules, func(a, b int) bool { return ordered.Rules[a].Priority < ordered.Rules[b].Priority })
	return ordered, nil
}

func validAction(action pb.AccessAction) bool {
	return action == pb.AccessAction_ACCESS_ACTION_ALLOW || action == pb.AccessAction_ACCESS_ACTION_DENY
}

func (i *inventory) networkSLO(ref *pb.PolicyRevisionRef) (*pb.NetworkSloRevision, error) {
	if ref == nil {
		return nil, nil
	}
	if !validPolicyRef(ref) {
		return nil, status.Error(codes.InvalidArgument, "a pinned SLO revision is required when specifying an SLO")
	}
	var matched *pb.NetworkSloRevision
	for _, candidate := range i.NetworkSLOs {
		if candidate.GetRef().GetPolicyId() != ref.PolicyId || candidate.GetRef().GetRevision() != ref.Revision {
			continue
		}
		if matched != nil {
			return nil, status.Error(codes.Internal, "backend returned duplicate SLO revisions")
		}
		matched = candidate
	}
	if matched == nil {
		return nil, status.Error(codes.NotFound, "SLO revision not found")
	}
	if matched.Enforcement != pb.SloEnforcement_SLO_ENFORCEMENT_SOFT && matched.Enforcement != pb.SloEnforcement_SLO_ENFORCEMENT_HARD {
		return nil, status.Error(codes.FailedPrecondition, "SLO must specify HARD or SOFT enforcement")
	}
	if matched.GetMaxPacketLossPpm() > 1000000 || (matched.MinBandwidthBps == nil && matched.MaxLatencyMs == nil && matched.MaxJitterMs == nil && matched.MaxPacketLossPpm == nil) {
		return nil, status.Error(codes.FailedPrecondition, "SLO must specify a valid bound")
	}
	return matched, nil
}
