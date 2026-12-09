// Package networkingv2 serves AWI's scoped inventory and read-only plans.
package networkingv2

import (
	"context"
	"errors"
	"strings"
	"unicode/utf8"

	pb "github.com/app-net-interface/awi-grpc/pb/networking/v2"
	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
)

// Snapshot is an immutable, authorized view of one workspace. Revision must
// change when any data in this view changes. Domains must use DomainID for
// their IDs. Links and workloads refer to those IDs.
type Snapshot struct {
	Revision       string
	Domains        []*pb.NetworkDomain
	Links          []*pb.NetworkLink
	Workloads      []*pb.Workload
	AccessPolicies []*pb.AccessPolicyRevision
	NetworkSLOs    []*pb.NetworkSloRevision
}

// LinkAssessment describes the adapter's ability to implement one planned
// link and the result of evaluating any SLO on that link.
type LinkAssessment struct {
	Supported bool
	Reason    string
	SLOResult pb.SloResult
}

// Backend authorizes requests using ctx and serves only the requested workspace.
// Assess reads capabilities and provider state for the resolved plan. It must
// perform no mutations and must return one assessment per link, in plan order.
// An assessment of MET for a hard SLO requires both current evidence and an
// adapter that can enforce its bounds. Reasons are returned to the caller.
type Backend interface {
	Snapshot(ctx context.Context, workspaceID string) (*Snapshot, error)
	Assess(ctx context.Context, workspaceID string, plan *pb.Plan) ([]LinkAssessment, error)
}

type server struct {
	pb.UnimplementedInventoryServiceServer
	pb.UnimplementedConnectivityServiceServer
	backend Backend
}

// Register adds the v2 services to a gRPC server. A host can also register the
// existing AWI services on the same server before serving requests.
func Register(registrar grpc.ServiceRegistrar, backend Backend) error {
	if backend == nil {
		return errors.New("AWI v2 requires a read-only backend")
	}
	s := &server{backend: backend}
	pb.RegisterInventoryServiceServer(registrar, s)
	pb.RegisterConnectivityServiceServer(registrar, s)
	return nil
}

type inventory struct {
	*Snapshot
	domains map[string]*pb.NetworkDomain
}

func (s *server) inventory(ctx context.Context, workspaceID string) (*inventory, error) {
	if !isIdentifier(workspaceID) {
		return nil, status.Error(codes.InvalidArgument, "workspace_id is required")
	}
	snapshot, err := s.backend.Snapshot(ctx, workspaceID)
	if err != nil {
		return nil, backendError(err, "inventory unavailable")
	}
	if snapshot == nil || !isIdentifier(snapshot.Revision) {
		return nil, status.Error(codes.Internal, "backend returned no inventory revision")
	}
	domains := make(map[string]*pb.NetworkDomain, len(snapshot.Domains))
	for _, domain := range snapshot.Domains {
		id, err := DomainID(domain.GetIdentity())
		if err != nil || domain.GetId() != id {
			return nil, status.Error(codes.Internal, "backend returned an invalid network domain identity")
		}
		if _, exists := domains[id]; exists {
			return nil, status.Error(codes.Internal, "backend returned a duplicate network domain")
		}
		domains[id] = domain
	}
	return &inventory{Snapshot: snapshot, domains: domains}, nil
}

func isIdentifier(value string) bool {
	return value != "" && utf8.ValidString(value) && value == strings.TrimSpace(value)
}

func backendError(err error, message string) error {
	if errors.Is(err, context.Canceled) || errors.Is(err, context.DeadlineExceeded) {
		return status.FromContextError(err).Err()
	}
	if _, ok := status.FromError(err); ok {
		return err
	}
	return status.Error(codes.Internal, message)
}
