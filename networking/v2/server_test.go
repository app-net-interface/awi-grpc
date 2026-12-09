package networkingv2_test

import (
	"context"
	"testing"

	v2 "github.com/app-net-interface/awi-grpc/networking/v2"
	pb "github.com/app-net-interface/awi-grpc/pb/networking/v2"
	"github.com/stretchr/testify/require"
	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
	"google.golang.org/protobuf/proto"
)

const workspace = "team-a"

type backendFixture struct {
	snapshot *v2.Snapshot
}

func (b *backendFixture) Snapshot(_ context.Context, workspaceID string) (*v2.Snapshot, error) {
	if workspaceID != workspace {
		return nil, status.Error(codes.PermissionDenied, "workspace is not authorized")
	}
	return b.snapshot, nil
}

func (*backendFixture) Assess(_ context.Context, _ string, plan *pb.Plan) ([]v2.LinkAssessment, error) {
	assessments := make([]v2.LinkAssessment, len(plan.GetLinks()))
	for index := range assessments {
		assessments[index] = v2.LinkAssessment{Supported: true}
		if plan.GetNetworkSlo() != nil {
			assessments[index].SLOResult = pb.SloResult_SLO_RESULT_UNVERIFIED
		}
	}
	for _, rule := range plan.GetAccessPolicy().GetRules() {
		if rule.GetAction() == pb.AccessAction_ACCESS_ACTION_DENY {
			assessments[0] = v2.LinkAssessment{Reason: "adapter cannot enforce deny rules"}
		}
	}
	return assessments, nil
}

func registerFixture(t *testing.T, grpcServer *grpc.Server) *v2.Snapshot {
	t.Helper()
	aws := func(account string) *pb.Authority {
		return &pb.Authority{Scope: &pb.Authority_Aws{Aws: &pb.Authority_AwsAccount{Partition: "aws", AccountId: account}}}
	}
	regional := func(account, region string) *pb.DomainIdentity {
		return &pb.DomainIdentity{
			Authority: aws(account), Kind: pb.DomainKind_DOMAIN_KIND_VPC, NativeId: "vpc-shared",
			Location: &pb.DomainIdentity_Region{Region: region},
		}
	}
	identities := []*pb.DomainIdentity{
		regional("111111111111", "us-east-1"), regional("111111111111", "us-west-2"), regional("222222222222", "us-east-1"),
		{
			Authority: &pb.Authority{Scope: &pb.Authority_Gcp{Gcp: &pb.Authority_GcpProject{ProjectId: "example-project"}}},
			Kind:      pb.DomainKind_DOMAIN_KIND_VPC, NativeId: "global/networks/shared",
			Location: &pb.DomainIdentity_Global_{Global: &pb.DomainIdentity_Global{}},
		},
	}
	snapshot := &v2.Snapshot{Revision: "rev-1"}
	for _, identity := range identities {
		id, err := v2.DomainID(identity)
		require.NoError(t, err)
		snapshot.Domains = append(snapshot.Domains, &pb.NetworkDomain{
			Id: id, Identity: identity, DisplayName: "shared", Labels: map[string]string{"team": "platform"},
		})
	}
	source, destination := snapshot.Domains[0].Id, snapshot.Domains[3].Id
	snapshot.Links = []*pb.NetworkLink{{
		Id: "link-1", ConnectionId: "connection-1", SourceDomainId: source, DestinationDomainId: destination,
		Direction: pb.RoutingDirection_ROUTING_DIRECTION_BIDIRECTIONAL,
	}}
	frontEnd := func(id, namespace, tier string) *pb.Workload {
		return &pb.Workload{
			Id: id, DomainId: source, Kind: pb.WorkloadKind_WORKLOAD_KIND_POD,
			Kubernetes: &pb.KubernetesScope{ClusterId: "cluster-1", Namespace: namespace},
			Labels:     map[string]string{"app": "frontend", "tier": tier},
		}
	}
	snapshot.Workloads = []*pb.Workload{
		frontEnd("front-prod", "production", "web"), frontEnd("front-staging", "staging", "web"), frontEnd("front-debug", "production", "debug"),
		{Id: "backend", DomainId: destination, Kind: pb.WorkloadKind_WORKLOAD_KIND_VM},
	}
	snapshot.AccessPolicies = []*pb.AccessPolicyRevision{
		{
			Ref: &pb.PolicyRevisionRef{PolicyId: "web", Revision: 1}, DefaultAction: pb.AccessAction_ACCESS_ACTION_DENY,
			Rules: []*pb.AccessRule{
				{Priority: 20, Action: pb.AccessAction_ACCESS_ACTION_ALLOW, IpProtocol: proto.Uint32(6), Ports: []*pb.PortRange{{First: 443, Last: 443}}},
				{Priority: 10, Action: pb.AccessAction_ACCESS_ACTION_ALLOW, IpProtocol: proto.Uint32(6), Ports: []*pb.PortRange{{First: 8443, Last: 8443}}},
			},
		},
		{
			Ref: &pb.PolicyRevisionRef{PolicyId: "web", Revision: 2}, DefaultAction: pb.AccessAction_ACCESS_ACTION_DENY,
			Rules: []*pb.AccessRule{{Priority: 10, Action: pb.AccessAction_ACCESS_ACTION_DENY}},
		},
	}
	snapshot.NetworkSLOs = []*pb.NetworkSloRevision{
		{Ref: &pb.PolicyRevisionRef{PolicyId: "loss", Revision: 1}, Enforcement: pb.SloEnforcement_SLO_ENFORCEMENT_SOFT, MaxPacketLossPpm: proto.Uint32(0)},
		{Ref: &pb.PolicyRevisionRef{PolicyId: "loss", Revision: 2}, Enforcement: pb.SloEnforcement_SLO_ENFORCEMENT_HARD, MaxPacketLossPpm: proto.Uint32(0)},
	}
	require.NoError(t, v2.Register(grpcServer, &backendFixture{snapshot: snapshot}))
	return snapshot
}

func TestScopedInventory(t *testing.T) {
	grpcServer := grpc.NewServer()
	snapshot := registerFixture(t, grpcServer)
	ctx, conn := serve(t, grpcServer)
	client := pb.NewInventoryServiceClient(conn)
	source := snapshot.Domains[0]
	query := &pb.DomainQuery{
		Authority: source.GetIdentity().GetAuthority(), Kind: source.GetIdentity().GetKind(),
		Region: proto.String("us-east-1"), DisplayName: proto.String("shared"), MatchLabels: map[string]string{"team": "platform"},
	}
	selector := &pb.DomainSelector{Target: &pb.DomainSelector_Query{Query: query}, Cardinality: pb.Cardinality_CARDINALITY_EXACTLY_ONE}
	resolved, err := client.ResolveDomainSelector(ctx, &pb.ResolveDomainSelectorRequest{WorkspaceId: workspace, Selector: selector})
	require.NoError(t, err)
	require.Len(t, resolved.GetDomains(), 1)
	require.Equal(t, source.Id, resolved.GetDomains()[0].Id)
	require.NotEqual(t, source.Id, snapshot.Domains[2].Id)
	query.Region = nil
	_, err = client.ResolveDomainSelector(ctx, &pb.ResolveDomainSelectorRequest{WorkspaceId: workspace, Selector: selector})
	require.Equal(t, codes.FailedPrecondition, status.Code(err))
	query.MatchLabels["team"] = "Platform"
	_, err = client.ResolveDomainSelector(ctx, &pb.ResolveDomainSelectorRequest{WorkspaceId: workspace, Selector: selector})
	require.Equal(t, codes.NotFound, status.Code(err))
	_, err = client.GetNetworkDomain(ctx, &pb.GetNetworkDomainRequest{WorkspaceId: "other-team", DomainId: source.Id})
	require.Equal(t, codes.PermissionDenied, status.Code(err))

	first, err := client.ListNetworkDomains(ctx, &pb.ListNetworkDomainsRequest{WorkspaceId: workspace, PageSize: 2})
	require.NoError(t, err)
	require.Len(t, first.GetDomains(), 2)
	require.NotEmpty(t, first.GetNextPageToken())
	second, err := client.ListNetworkDomains(ctx, &pb.ListNetworkDomainsRequest{WorkspaceId: workspace, PageSize: 2, PageToken: first.GetNextPageToken()})
	require.NoError(t, err)
	require.Len(t, second.GetDomains(), 2)
	require.Empty(t, second.GetNextPageToken())
	require.Less(t, first.GetDomains()[1].Id, second.GetDomains()[0].Id)
	_, err = client.ListNetworkDomains(ctx, &pb.ListNetworkDomainsRequest{WorkspaceId: workspace, Filter: query, PageToken: first.GetNextPageToken()})
	require.Equal(t, codes.InvalidArgument, status.Code(err))
}

func TestReadOnlyNetworkPlan(t *testing.T) {
	grpcServer := grpc.NewServer()
	snapshot := registerFixture(t, grpcServer)
	ctx, conn := serve(t, grpcServer)
	client := pb.NewConnectivityServiceClient(conn)
	request := &pb.PlanNetworkConnectionRequest{
		WorkspaceId: workspace,
		Source: &pb.DomainSelector{
			Target: &pb.DomainSelector_Query{Query: &pb.DomainQuery{
				Authority: snapshot.Domains[0].GetIdentity().GetAuthority(), Kind: pb.DomainKind_DOMAIN_KIND_VPC,
			}}, Cardinality: pb.Cardinality_CARDINALITY_ALL_MATCHES,
		},
		Destination: &pb.DomainSelector{
			Target: &pb.DomainSelector_DomainId{DomainId: snapshot.Domains[3].Id}, Cardinality: pb.Cardinality_CARDINALITY_EXACTLY_ONE,
		},
		Direction: pb.RoutingDirection_ROUTING_DIRECTION_BIDIRECTIONAL,
	}
	_, err := client.PlanNetworkConnection(ctx, request)
	require.Equal(t, codes.InvalidArgument, status.Code(err))
	request.MaxPairs = 1
	_, err = client.PlanNetworkConnection(ctx, request)
	require.Equal(t, codes.FailedPrecondition, status.Code(err))
	request.MaxPairs = 2
	plan, err := client.PlanNetworkConnection(ctx, request)
	require.NoError(t, err)
	require.Equal(t, "rev-1", plan.GetInventoryRevision())
	require.Len(t, plan.GetLinks(), 2)
	require.Empty(t, plan.GetLinks()[0].GetLink().GetId())
	require.Equal(t, snapshot.Domains[3].Id, plan.GetLinks()[0].GetDestination().GetId())
	disconnect, err := client.PlanDisconnect(ctx, &pb.PlanDisconnectRequest{WorkspaceId: workspace, LinkIds: []string{"link-1"}})
	require.NoError(t, err)
	require.Equal(t, pb.PlanKind_PLAN_KIND_DISCONNECT, disconnect.GetKind())
	require.Equal(t, "link-1", disconnect.GetLinks()[0].GetLink().GetId())
	_, err = client.PlanDisconnect(ctx, &pb.PlanDisconnectRequest{WorkspaceId: workspace, LinkIds: []string{"link-1", "link-1"}})
	require.Equal(t, codes.InvalidArgument, status.Code(err))
}

func TestApplicationPlanAppliesAllSelectorClausesAndChecksPolicies(t *testing.T) {
	grpcServer := grpc.NewServer()
	registerFixture(t, grpcServer)
	ctx, conn := serve(t, grpcServer)
	client := pb.NewConnectivityServiceClient(conn)
	request := &pb.PlanApplicationConnectionRequest{
		WorkspaceId: workspace, LinkIds: []string{"link-1"},
		Source: &pb.WorkloadSelector{
			Target: &pb.WorkloadSelector_Query{Query: &pb.WorkloadQuery{
				Kind: pb.WorkloadKind_WORKLOAD_KIND_POD, Kubernetes: &pb.KubernetesScope{ClusterId: "cluster-1", Namespace: "production"},
				MatchLabels: map[string]string{"app": "frontend"},
				Expressions: []*pb.LabelExpression{{Key: "tier", Operator: pb.LabelExpression_OPERATOR_NOT_IN, Values: []string{"debug"}}},
			}}, Cardinality: pb.Cardinality_CARDINALITY_EXACTLY_ONE,
		},
		Destination: &pb.WorkloadSelector{
			Target: &pb.WorkloadSelector_WorkloadId{WorkloadId: "backend"}, Cardinality: pb.Cardinality_CARDINALITY_EXACTLY_ONE,
		},
		AccessPolicy: &pb.PolicyRevisionRef{PolicyId: "web", Revision: 1},
		NetworkSlo:   &pb.PolicyRevisionRef{PolicyId: "loss", Revision: 1},
	}
	plan, err := client.PlanApplicationConnection(ctx, request)
	require.NoError(t, err)
	require.Len(t, plan.GetLinks()[0].GetSourceWorkloads(), 1)
	require.Equal(t, "front-prod", plan.GetLinks()[0].GetSourceWorkloads()[0].GetId())
	require.Equal(t, uint32(10), plan.GetAccessPolicy().GetRules()[0].GetPriority())
	require.NotNil(t, plan.GetNetworkSlo().MaxPacketLossPpm)
	require.Equal(t, pb.SloResult_SLO_RESULT_UNVERIFIED, plan.GetLinks()[0].GetSloResult())
	request.NetworkSlo.Revision = 2
	_, err = client.PlanApplicationConnection(ctx, request)
	require.Equal(t, codes.FailedPrecondition, status.Code(err))
	require.Contains(t, err.Error(), "hard SLO")
	request.NetworkSlo = nil
	request.AccessPolicy.Revision = 2
	_, err = client.PlanApplicationConnection(ctx, request)
	require.Equal(t, codes.FailedPrecondition, status.Code(err))
	require.Contains(t, err.Error(), "cannot enforce deny")
}
