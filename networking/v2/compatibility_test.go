package networkingv2_test

import (
	"context"
	"crypto/sha256"
	"fmt"
	"net"
	"testing"
	"time"

	legacy "github.com/app-net-interface/awi-grpc/pb"
	pb "github.com/app-net-interface/awi-grpc/pb/networking/v2"
	"github.com/stretchr/testify/require"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/grpc/test/bufconn"
	"google.golang.org/protobuf/proto"
	"google.golang.org/protobuf/reflect/protodesc"
	"google.golang.org/protobuf/reflect/protoregistry"
	"google.golang.org/protobuf/types/descriptorpb"
)

// Fingerprint of the generated v1 descriptors at 2310ca4. This locks down
// service and method names, wire field numbers/types, and JSON field names.
const legacyDescriptorSHA256 = "86c841abe4cc17e25e0e1c378c18d540e5f357cea0d9982f64b851d0e7da5e82"

func TestV1Descriptors(t *testing.T) {
	set := &descriptorpb.FileDescriptorSet{}
	for _, name := range []string{
		"app_connection.proto", "app_connection_controller.proto", "cloud_request.proto", "common.proto",
		"network_domain.proto", "network_domain_connection.proto", "network_policy.proto", "network_policy_service.proto",
		"options.proto", "security_policies.proto", "security_policy_service.proto", "service_controller.proto", "sla.proto",
	} {
		descriptor, err := protoregistry.GlobalFiles.FindFileByPath(name)
		require.NoError(t, err)
		set.File = append(set.File, protodesc.ToFileDescriptorProto(descriptor))
	}
	data, err := (proto.MarshalOptions{Deterministic: true}).Marshal(set)
	require.NoError(t, err)
	require.Equal(t, legacyDescriptorSHA256, fmt.Sprintf("%x", sha256.Sum256(data)))
}

type legacyFixture struct {
	legacy.UnimplementedConnectionControllerServer
	legacy.UnimplementedAppConnectionControllerServer
	legacy.UnimplementedCloudServer
	legacy.UnimplementedNetworkSLAServiceServer
	legacy.UnimplementedSecurityPolicyServiceServer
}

func (*legacyFixture) Connect(_ context.Context, request *legacy.ConnectionRequest) (*legacy.ConnectionResponse, error) {
	return &legacy.ConnectionResponse{ConnectionId: request.GetMetadata().GetName(), Status: legacy.Status_IN_PROGRESS}, nil
}

func (*legacyFixture) GetConnectionStatus(_ context.Context, request *legacy.ConnectionStatusRequest) (*legacy.ConnectionStatusResponse, error) {
	if request.GetConnectionId() != "existing:link" {
		return nil, fmt.Errorf("unexpected legacy connection ID")
	}
	return &legacy.ConnectionStatusResponse{ConnectionStatus: legacy.Status_SUCCESS}, nil
}

func (*legacyFixture) ListConnectedApps(context.Context, *legacy.ListAppConnectionsRequest) (*legacy.ListAppConnectionsResponse, error) {
	return &legacy.ListAppConnectionsResponse{AppConnections: []*legacy.AppConnectionInformation{{Id: "legacy-app"}}}, nil
}

func (*legacyFixture) ListVPCs(context.Context, *legacy.ListVPCRequest) (*legacy.ListVPCResponse, error) {
	return &legacy.ListVPCResponse{VPCs: []*legacy.VPC{{ID: "legacy-vpc"}}}, nil
}

func (*legacyFixture) ListNetworkSLAs(context.Context, *legacy.NetworkSLAListReqest) (*legacy.NetworkSLAListResponse, error) {
	return &legacy.NetworkSLAListResponse{NetworkSLAs: []*legacy.NetworkSLA{{Priority: "essential"}}}, nil
}

func (*legacyFixture) ListAccessPolicies(context.Context, *legacy.AccessPolicyListRequest) (*legacy.AccessPolicyListResponse, error) {
	return &legacy.AccessPolicyListResponse{AccessPolicies: []*legacy.Security_AccessPolicy{{AccessType: "allow"}}}, nil
}

func serve(t *testing.T, server *grpc.Server) (context.Context, *grpc.ClientConn) {
	t.Helper()
	listener := bufconn.Listen(1 << 20)
	go func() { _ = server.Serve(listener) }()
	t.Cleanup(server.Stop)
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	t.Cleanup(cancel)
	connection, err := grpc.DialContext(ctx, "passthrough:///awi-test", grpc.WithContextDialer(func(ctx context.Context, _ string) (net.Conn, error) {
		return listener.DialContext(ctx)
	}), grpc.WithTransportCredentials(insecure.NewCredentials()), grpc.WithBlock())
	require.NoError(t, err)
	t.Cleanup(func() { _ = connection.Close() })
	return ctx, connection
}

func TestV1AndV2ShareListener(t *testing.T) {
	grpcServer := grpc.NewServer()
	v1 := &legacyFixture{}
	legacy.RegisterConnectionControllerServer(grpcServer, v1)
	legacy.RegisterAppConnectionControllerServer(grpcServer, v1)
	legacy.RegisterCloudServer(grpcServer, v1)
	legacy.RegisterNetworkSLAServiceServer(grpcServer, v1)
	legacy.RegisterSecurityPolicyServiceServer(grpcServer, v1)
	registerFixture(t, grpcServer)
	ctx, conn := serve(t, grpcServer)

	request := &legacy.ConnectionRequest{
		Metadata: &legacy.ConnectionMetadata{Name: "existing:link"},
		Spec:     &legacy.NetworkDomainConnectionConfig{},
	}
	response := &legacy.ConnectionResponse{}
	require.NoError(t, conn.Invoke(ctx, "/ConnectionController/Connect", request, response))
	require.Equal(t, "existing:link", response.GetConnectionId())
	require.Equal(t, legacy.Status_IN_PROGRESS, response.GetStatus())
	connectionStatus, err := legacy.NewConnectionControllerClient(conn).GetConnectionStatus(ctx, &legacy.ConnectionStatusRequest{ConnectionId: response.GetConnectionId()})
	require.NoError(t, err)
	require.Equal(t, legacy.Status_SUCCESS, connectionStatus.GetConnectionStatus())

	apps, err := legacy.NewAppConnectionControllerClient(conn).ListConnectedApps(ctx, &legacy.ListAppConnectionsRequest{})
	require.NoError(t, err)
	require.Equal(t, "legacy-app", apps.GetAppConnections()[0].GetId())
	vpcs, err := legacy.NewCloudClient(conn).ListVPCs(ctx, &legacy.ListVPCRequest{})
	require.NoError(t, err)
	require.Equal(t, "legacy-vpc", vpcs.GetVPCs()[0].GetID())
	slas, err := legacy.NewNetworkSLAServiceClient(conn).ListNetworkSLAs(ctx, &legacy.NetworkSLAListReqest{})
	require.NoError(t, err)
	require.Equal(t, "essential", slas.GetNetworkSLAs()[0].GetPriority())
	policies, err := legacy.NewSecurityPolicyServiceClient(conn).ListAccessPolicies(ctx, &legacy.AccessPolicyListRequest{})
	require.NoError(t, err)
	require.Equal(t, "allow", policies.GetAccessPolicies()[0].GetAccessType())

	inventory, err := pb.NewInventoryServiceClient(conn).ListNetworkDomains(ctx, &pb.ListNetworkDomainsRequest{WorkspaceId: workspace})
	require.NoError(t, err)
	require.Len(t, inventory.GetDomains(), 4)
}
