package networkingv2

import (
	"context"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"sort"
	"strconv"

	pb "github.com/app-net-interface/awi-grpc/pb/networking/v2"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
	"google.golang.org/protobuf/proto"
)

// DomainID deterministically identifies a canonical provider identity. The
// adapter supplies canonical provider identifiers and explicit location.
func DomainID(identity *pb.DomainIdentity) (string, error) {
	if err := validateDomainScope(identity.GetAuthority(), identity.GetKind()); err != nil {
		return "", err
	}
	if !isIdentifier(identity.GetNativeId()) {
		return "", fmt.Errorf("native_id is required")
	}
	locationType, location := "global", ""
	switch value := identity.GetLocation().(type) {
	case *pb.DomainIdentity_Region:
		if !isIdentifier(value.Region) {
			return "", fmt.Errorf("region must be nonempty")
		}
		locationType, location = "region", value.Region
	case *pb.DomainIdentity_Global_:
		if value.Global == nil {
			return "", fmt.Errorf("global location is required")
		}
	default:
		return "", fmt.Errorf("a global or regional location is required")
	}
	parts := append(authorityParts(identity.GetAuthority()), strconv.Itoa(int(identity.GetKind())), locationType, location, identity.GetNativeId())
	return "nd_" + digest(parts), nil
}

func authorityParts(authority *pb.Authority) []string {
	switch scope := authority.GetScope().(type) {
	case *pb.Authority_Aws:
		return []string{"aws", scope.Aws.GetPartition(), scope.Aws.GetAccountId()}
	case *pb.Authority_Gcp:
		return []string{"gcp", scope.Gcp.GetProjectId()}
	case *pb.Authority_Azure:
		return []string{"azure", scope.Azure.GetTenantId(), scope.Azure.GetSubscriptionId()}
	case *pb.Authority_Sdwan:
		return []string{"sdwan", scope.Sdwan.GetControllerId()}
	default:
		return nil
	}
}

func validateDomainScope(authority *pb.Authority, kind pb.DomainKind) error {
	parts := authorityParts(authority)
	if len(parts) == 0 {
		return fmt.Errorf("authority is required")
	}
	for _, part := range parts {
		if !isIdentifier(part) {
			return fmt.Errorf("authority identifiers are required")
		}
	}
	switch parts[0] {
	case "aws", "gcp":
		if kind == pb.DomainKind_DOMAIN_KIND_VPC {
			return nil
		}
	case "azure":
		if kind == pb.DomainKind_DOMAIN_KIND_VNET {
			return nil
		}
	case "sdwan":
		if kind == pb.DomainKind_DOMAIN_KIND_VPN_SEGMENT || kind == pb.DomainKind_DOMAIN_KIND_VRF {
			return nil
		}
	}
	return fmt.Errorf("kind must be valid for its authority")
}

func digest(parts []string) string {
	data, _ := json.Marshal(parts) // A slice of strings is always encodable.
	sum := sha256.Sum256(data)
	return hex.EncodeToString(sum[:])
}

func validateDomainQuery(query *pb.DomainQuery) error {
	if err := validateDomainScope(query.GetAuthority(), query.GetKind()); err != nil {
		return status.Error(codes.InvalidArgument, err.Error())
	}
	if (query.DisplayName != nil && !isIdentifier(query.GetDisplayName())) ||
		(query.Region != nil && !isIdentifier(query.GetRegion())) {
		return status.Error(codes.InvalidArgument, "query name and region must be nonempty when specified")
	}
	return nil
}

func matchLabels(required, labels map[string]string) bool {
	for key, value := range required {
		if actual, exists := labels[key]; !exists || actual != value {
			return false
		}
	}
	return true
}

func (i *inventory) matchingDomains(query *pb.DomainQuery) ([]*pb.NetworkDomain, error) {
	var matches []*pb.NetworkDomain
	authority := ""
	if query != nil {
		if err := validateDomainQuery(query); err != nil {
			return nil, err
		}
		authority = digest(authorityParts(query.GetAuthority()))
	}
	for _, domain := range i.Domains {
		identity := domain.GetIdentity()
		if query != nil && (identity.GetKind() != query.GetKind() || digest(authorityParts(identity.GetAuthority())) != authority ||
			(query.DisplayName != nil && domain.GetDisplayName() != query.GetDisplayName()) ||
			(query.Region != nil && identity.GetRegion() != query.GetRegion()) ||
			!matchLabels(query.GetMatchLabels(), domain.GetLabels())) {
			continue
		}
		matches = append(matches, domain)
	}
	sort.Slice(matches, func(a, b int) bool { return matches[a].Id < matches[b].Id })
	return matches, nil
}

type pageCursor struct {
	Scope    string `json:"scope"`
	Revision string `json:"revision"`
	After    string `json:"after"`
}

func (s *server) ListNetworkDomains(ctx context.Context, req *pb.ListNetworkDomainsRequest) (*pb.ListNetworkDomainsResponse, error) {
	i, err := s.inventory(ctx, req.GetWorkspaceId())
	if err != nil {
		return nil, err
	}
	pageSize := int(req.GetPageSize())
	if req.GetPageSize() > 500 {
		return nil, status.Error(codes.InvalidArgument, "page_size cannot exceed 500")
	}
	if pageSize == 0 {
		pageSize = 50
	}
	domains, err := i.matchingDomains(req.GetFilter())
	if err != nil {
		return nil, err
	}
	filter, err := (proto.MarshalOptions{Deterministic: true}).Marshal(req.GetFilter())
	if err != nil {
		return nil, status.Error(codes.InvalidArgument, "invalid inventory filter")
	}
	scope := digest([]string{req.GetWorkspaceId(), base64.RawURLEncoding.EncodeToString(filter)})
	start := 0
	if token := req.GetPageToken(); token != "" {
		cursor := pageCursor{}
		data, err := base64.RawURLEncoding.DecodeString(token)
		if err != nil || json.Unmarshal(data, &cursor) != nil || cursor.Scope != scope || cursor.After == "" {
			return nil, status.Error(codes.InvalidArgument, "invalid page_token for this query")
		}
		if cursor.Revision != i.Revision {
			return nil, status.Error(codes.FailedPrecondition, "inventory revision changed; start a new list")
		}
		start = sort.Search(len(domains), func(index int) bool { return domains[index].Id >= cursor.After })
		if start == len(domains) || domains[start].Id != cursor.After {
			return nil, status.Error(codes.InvalidArgument, "page_token cursor is not in this query")
		}
		start++
	}
	end := start + pageSize
	response := &pb.ListNetworkDomainsResponse{InventoryRevision: i.Revision}
	if end < len(domains) {
		data, _ := json.Marshal(pageCursor{Scope: scope, Revision: i.Revision, After: domains[end-1].Id})
		response.NextPageToken = base64.RawURLEncoding.EncodeToString(data)
	} else {
		end = len(domains)
	}
	response.Domains = cloneDomains(domains[start:end])
	return response, nil
}

func (s *server) GetNetworkDomain(ctx context.Context, req *pb.GetNetworkDomainRequest) (*pb.NetworkDomain, error) {
	i, err := s.inventory(ctx, req.GetWorkspaceId())
	if err != nil {
		return nil, err
	}
	domain, err := i.domain(req.GetDomainId())
	if err != nil {
		return nil, err
	}
	return proto.Clone(domain).(*pb.NetworkDomain), nil
}

func (i *inventory) domain(id string) (*pb.NetworkDomain, error) {
	if !isIdentifier(id) {
		return nil, status.Error(codes.InvalidArgument, "domain_id is required")
	}
	domain, ok := i.domains[id]
	if !ok {
		return nil, status.Error(codes.NotFound, "network domain not found in this workspace")
	}
	return domain, nil
}

func (s *server) ResolveDomainSelector(ctx context.Context, req *pb.ResolveDomainSelectorRequest) (*pb.ResolveDomainSelectorResponse, error) {
	i, err := s.inventory(ctx, req.GetWorkspaceId())
	if err != nil {
		return nil, err
	}
	domains, err := i.resolveDomains(req.GetSelector())
	if err != nil {
		return nil, err
	}
	return &pb.ResolveDomainSelectorResponse{Domains: cloneDomains(domains), InventoryRevision: i.Revision}, nil
}

func (i *inventory) resolveDomains(selector *pb.DomainSelector) ([]*pb.NetworkDomain, error) {
	if err := validateCardinality(selector.GetCardinality()); err != nil {
		return nil, err
	}
	switch target := selector.GetTarget().(type) {
	case *pb.DomainSelector_DomainId:
		if selector.GetCardinality() != pb.Cardinality_CARDINALITY_EXACTLY_ONE {
			return nil, status.Error(codes.InvalidArgument, "exact domain selection requires EXACTLY_ONE")
		}
		domain, err := i.domain(target.DomainId)
		if err != nil {
			return nil, err
		}
		return []*pb.NetworkDomain{domain}, nil
	case *pb.DomainSelector_Query:
		if target.Query == nil {
			return nil, status.Error(codes.InvalidArgument, "domain query is required")
		}
		matches, err := i.matchingDomains(target.Query)
		if err != nil {
			return nil, err
		}
		return matches, checkMatchCount(len(matches), selector.GetCardinality())
	default:
		return nil, status.Error(codes.InvalidArgument, "domain selector target is required")
	}
}

func validateCardinality(cardinality pb.Cardinality) error {
	if cardinality != pb.Cardinality_CARDINALITY_EXACTLY_ONE && cardinality != pb.Cardinality_CARDINALITY_ALL_MATCHES {
		return status.Error(codes.InvalidArgument, "cardinality must be EXACTLY_ONE or ALL_MATCHES")
	}
	return nil
}

func checkMatchCount(count int, cardinality pb.Cardinality) error {
	if count == 0 {
		return status.Error(codes.NotFound, "selector matched no resources")
	}
	if cardinality == pb.Cardinality_CARDINALITY_EXACTLY_ONE && count != 1 {
		return status.Errorf(codes.FailedPrecondition, "selector matched %d resources, expected exactly one", count)
	}
	return nil
}

func cloneDomains(domains []*pb.NetworkDomain) []*pb.NetworkDomain {
	clones := make([]*pb.NetworkDomain, 0, len(domains))
	for _, domain := range domains {
		clones = append(clones, proto.Clone(domain).(*pb.NetworkDomain))
	}
	return clones
}
