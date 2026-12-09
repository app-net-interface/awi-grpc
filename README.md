# awi-grpc

Application WAN Interface (AWI) GRPC protobuf. This repository defines all services and methods defined as part of AWI.

## Code generation

To generate code from protobufs code run `make generate`.
This generates javascript, typescript and golang code for GRPC.

To generate mocks run `make mocks`.

To generate the v1 bindings and mocks, run `make`.

## Read-only v2 networking

The `awi.networking.v2` package exposes workspace-scoped inventory and previews for network connections, application connections, and disconnections. Generate its Go bindings with `make generate-v2`. Run `go test ./...` to check the v1 descriptors and exercise both versions on one gRPC listener.

A host registers the Go service with its own authorized read-only backend before it starts serving:

```go
import networkingv2 "github.com/app-net-interface/awi-grpc/networking/v2"

if err := networkingv2.Register(grpcServer, backend); err != nil {
    return err
}
```

The backend authorizes `workspace_id` using the caller context and provides an immutable, complete view at one inventory revision. It assigns canonical domain IDs with `DomainID`. Workspace identity is distinct from the provider authority that owns a domain. An inventory page token is valid for the same workspace, filter, and revision.

Scope domain queries to a provider authority and kind. Combine query clauses with AND, and choose the selector cardinality explicitly. Network plans that use `ALL_MATCHES` require `max_pairs`. Application selectors resolve separately on each selected link. Pod and service queries require a cluster and namespace. `NOT_IN` requires the label to exist, and `DOES_NOT_EXIST` selects resources where the label is absent.

The backend assesses every resolved link against its adapter's capabilities and provider state at the plan's revision. This includes routing and CIDR compatibility for network plans, effective rule precedence and actions for application plans, and dependencies and ownership for disconnect plans. A hard SLO requires current evidence and an enforceable bound. Both planning and capability assessment are read-only. Plans are previews and contain no operation IDs.

The Catalyst SD-WAN controller and full AWI Helm chart can expose these services beside v1. See the controller README for the authorized inventory backend and Secret configuration. Native gRPC uses paths such as `/awi.networking.v2.InventoryService/ListNetworkDomains`.

Run `npm ci` and `make generate-v2` with protoc 27.1 to regenerate the pinned
Go and browser bindings. Set `V2_TS_OUT` to write the browser output into the
UI's v2 SDK directory in the same generation step.

## Contributing

Thank you for interest in contributing! Please refer to our
[contributing guide](CONTRIBUTING.md).

## License

awi-grpc is released under the Apache 2.0 license. See
[LICENSE](./LICENSE).

awi-grpc is also made possible thanks to
[third party open source projects](NOTICE).
