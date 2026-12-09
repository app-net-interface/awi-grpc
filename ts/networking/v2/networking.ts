/* eslint-disable */
import Long from "long";
import type { CallContext, CallOptions } from "nice-grpc-common";
import _m0 from "protobufjs/minimal";

export const protobufPackage = "awi.networking.v2";

export enum DomainKind {
  DOMAIN_KIND_UNSPECIFIED = 0,
  DOMAIN_KIND_VPC = 1,
  DOMAIN_KIND_VNET = 2,
  DOMAIN_KIND_VPN_SEGMENT = 3,
  DOMAIN_KIND_VRF = 4,
  UNRECOGNIZED = -1,
}

export enum Cardinality {
  CARDINALITY_UNSPECIFIED = 0,
  CARDINALITY_EXACTLY_ONE = 1,
  CARDINALITY_ALL_MATCHES = 2,
  UNRECOGNIZED = -1,
}

export enum RoutingDirection {
  ROUTING_DIRECTION_UNSPECIFIED = 0,
  ROUTING_DIRECTION_SOURCE_TO_DESTINATION = 1,
  ROUTING_DIRECTION_BIDIRECTIONAL = 2,
  UNRECOGNIZED = -1,
}

export enum WorkloadKind {
  WORKLOAD_KIND_UNSPECIFIED = 0,
  WORKLOAD_KIND_VM = 1,
  WORKLOAD_KIND_SUBNET = 2,
  WORKLOAD_KIND_POD = 3,
  WORKLOAD_KIND_SERVICE = 4,
  UNRECOGNIZED = -1,
}

export enum AccessAction {
  ACCESS_ACTION_UNSPECIFIED = 0,
  ACCESS_ACTION_ALLOW = 1,
  ACCESS_ACTION_DENY = 2,
  UNRECOGNIZED = -1,
}

export enum SloEnforcement {
  SLO_ENFORCEMENT_UNSPECIFIED = 0,
  SLO_ENFORCEMENT_HARD = 1,
  SLO_ENFORCEMENT_SOFT = 2,
  UNRECOGNIZED = -1,
}

export enum PlanKind {
  PLAN_KIND_UNSPECIFIED = 0,
  PLAN_KIND_NETWORK_CONNECTION = 1,
  PLAN_KIND_APPLICATION_CONNECTION = 2,
  PLAN_KIND_DISCONNECT = 3,
  UNRECOGNIZED = -1,
}

export enum SloResult {
  SLO_RESULT_UNSPECIFIED = 0,
  SLO_RESULT_MET = 1,
  SLO_RESULT_UNMET = 2,
  SLO_RESULT_UNVERIFIED = 3,
  UNRECOGNIZED = -1,
}

export interface Authority {
  scope?:
    | { $case: "aws"; aws: Authority_AwsAccount }
    | { $case: "gcp"; gcp: Authority_GcpProject }
    | { $case: "azure"; azure: Authority_AzureSubscription }
    | { $case: "sdwan"; sdwan: Authority_SdwanController }
    | undefined;
}

export interface Authority_AwsAccount {
  partition: string;
  accountId: string;
}

export interface Authority_GcpProject {
  projectId: string;
}

export interface Authority_AzureSubscription {
  tenantId: string;
  subscriptionId: string;
}

export interface Authority_SdwanController {
  controllerId: string;
}

export interface DomainIdentity {
  authority: Authority | undefined;
  kind: DomainKind;
  nativeId: string;
  location?: { $case: "region"; region: string } | { $case: "global"; global: DomainIdentity_Global } | undefined;
}

export interface DomainIdentity_Global {
}

export interface NetworkDomain {
  id: string;
  identity: DomainIdentity | undefined;
  displayName: string;
  labels: { [key: string]: string };
  cidrs: string[];
}

export interface NetworkDomain_LabelsEntry {
  key: string;
  value: string;
}

export interface DomainQuery {
  authority: Authority | undefined;
  kind: DomainKind;
  displayName?: string | undefined;
  region?: string | undefined;
  matchLabels: { [key: string]: string };
}

export interface DomainQuery_MatchLabelsEntry {
  key: string;
  value: string;
}

export interface DomainSelector {
  target?: { $case: "domainId"; domainId: string } | { $case: "query"; query: DomainQuery } | undefined;
  cardinality: Cardinality;
}

export interface ListNetworkDomainsRequest {
  workspaceId: string;
  filter: DomainQuery | undefined;
  pageSize: number;
  pageToken: string;
}

export interface ListNetworkDomainsResponse {
  domains: NetworkDomain[];
  inventoryRevision: string;
  nextPageToken: string;
}

export interface GetNetworkDomainRequest {
  workspaceId: string;
  domainId: string;
}

export interface ResolveDomainSelectorRequest {
  workspaceId: string;
  selector: DomainSelector | undefined;
}

export interface ResolveDomainSelectorResponse {
  domains: NetworkDomain[];
  inventoryRevision: string;
}

export interface NetworkLink {
  id: string;
  connectionId: string;
  sourceDomainId: string;
  destinationDomainId: string;
  direction: RoutingDirection;
}

export interface PlanNetworkConnectionRequest {
  workspaceId: string;
  source: DomainSelector | undefined;
  destination: DomainSelector | undefined;
  direction: RoutingDirection;
  /** Required when either selector uses ALL_MATCHES. */
  maxPairs: number;
}

export interface KubernetesScope {
  clusterId: string;
  namespace: string;
}

export interface Workload {
  id: string;
  domainId: string;
  kind: WorkloadKind;
  name: string;
  labels: { [key: string]: string };
  kubernetes: KubernetesScope | undefined;
}

export interface Workload_LabelsEntry {
  key: string;
  value: string;
}

export interface LabelExpression {
  key: string;
  operator: LabelExpression_Operator;
  values: string[];
}

export enum LabelExpression_Operator {
  OPERATOR_UNSPECIFIED = 0,
  OPERATOR_IN = 1,
  OPERATOR_NOT_IN = 2,
  OPERATOR_EXISTS = 3,
  OPERATOR_DOES_NOT_EXIST = 4,
  UNRECOGNIZED = -1,
}

export interface WorkloadQuery {
  kind: WorkloadKind;
  name?: string | undefined;
  matchLabels: { [key: string]: string };
  expressions: LabelExpression[];
  kubernetes: KubernetesScope | undefined;
}

export interface WorkloadQuery_MatchLabelsEntry {
  key: string;
  value: string;
}

export interface WorkloadSelector {
  target?: { $case: "workloadId"; workloadId: string } | { $case: "query"; query: WorkloadQuery } | undefined;
  cardinality: Cardinality;
}

export interface PolicyRevisionRef {
  policyId: string;
  revision: string;
}

export interface PortRange {
  first: number;
  last: number;
}

export interface AccessRule {
  priority: number;
  action: AccessAction;
  ipProtocol?: number | undefined;
  ports: PortRange[];
}

export interface AccessPolicyRevision {
  ref: PolicyRevisionRef | undefined;
  defaultAction: AccessAction;
  rules: AccessRule[];
}

export interface NetworkSloRevision {
  ref: PolicyRevisionRef | undefined;
  enforcement: SloEnforcement;
  minBandwidthBps?: string | undefined;
  maxLatencyMs?: number | undefined;
  maxJitterMs?: number | undefined;
  maxPacketLossPpm?: number | undefined;
}

export interface PlanApplicationConnectionRequest {
  workspaceId: string;
  linkIds: string[];
  /** On each link, source and destination follow the stored link orientation. */
  source: WorkloadSelector | undefined;
  destination: WorkloadSelector | undefined;
  accessPolicy: PolicyRevisionRef | undefined;
  networkSlo: PolicyRevisionRef | undefined;
}

export interface PlanDisconnectRequest {
  workspaceId: string;
  linkIds: string[];
}

export interface PlannedLink {
  link: NetworkLink | undefined;
  source: NetworkDomain | undefined;
  destination: NetworkDomain | undefined;
  sourceWorkloads: Workload[];
  destinationWorkloads: Workload[];
  sloResult: SloResult;
}

export interface Plan {
  inventoryRevision: string;
  kind: PlanKind;
  links: PlannedLink[];
  accessPolicy: AccessPolicyRevision | undefined;
  networkSlo: NetworkSloRevision | undefined;
}

function createBaseAuthority(): Authority {
  return { scope: undefined };
}

export const Authority = {
  encode(message: Authority, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    switch (message.scope?.$case) {
      case "aws":
        Authority_AwsAccount.encode(message.scope.aws, writer.uint32(10).fork()).ldelim();
        break;
      case "gcp":
        Authority_GcpProject.encode(message.scope.gcp, writer.uint32(18).fork()).ldelim();
        break;
      case "azure":
        Authority_AzureSubscription.encode(message.scope.azure, writer.uint32(26).fork()).ldelim();
        break;
      case "sdwan":
        Authority_SdwanController.encode(message.scope.sdwan, writer.uint32(34).fork()).ldelim();
        break;
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): Authority {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseAuthority();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.scope = { $case: "aws", aws: Authority_AwsAccount.decode(reader, reader.uint32()) };
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.scope = { $case: "gcp", gcp: Authority_GcpProject.decode(reader, reader.uint32()) };
          continue;
        case 3:
          if (tag !== 26) {
            break;
          }

          message.scope = { $case: "azure", azure: Authority_AzureSubscription.decode(reader, reader.uint32()) };
          continue;
        case 4:
          if (tag !== 34) {
            break;
          }

          message.scope = { $case: "sdwan", sdwan: Authority_SdwanController.decode(reader, reader.uint32()) };
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<Authority>): Authority {
    return Authority.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<Authority>): Authority {
    const message = createBaseAuthority();
    if (object.scope?.$case === "aws" && object.scope?.aws !== undefined && object.scope?.aws !== null) {
      message.scope = { $case: "aws", aws: Authority_AwsAccount.fromPartial(object.scope.aws) };
    }
    if (object.scope?.$case === "gcp" && object.scope?.gcp !== undefined && object.scope?.gcp !== null) {
      message.scope = { $case: "gcp", gcp: Authority_GcpProject.fromPartial(object.scope.gcp) };
    }
    if (object.scope?.$case === "azure" && object.scope?.azure !== undefined && object.scope?.azure !== null) {
      message.scope = { $case: "azure", azure: Authority_AzureSubscription.fromPartial(object.scope.azure) };
    }
    if (object.scope?.$case === "sdwan" && object.scope?.sdwan !== undefined && object.scope?.sdwan !== null) {
      message.scope = { $case: "sdwan", sdwan: Authority_SdwanController.fromPartial(object.scope.sdwan) };
    }
    return message;
  },
};

function createBaseAuthority_AwsAccount(): Authority_AwsAccount {
  return { partition: "", accountId: "" };
}

export const Authority_AwsAccount = {
  encode(message: Authority_AwsAccount, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.partition !== "") {
      writer.uint32(10).string(message.partition);
    }
    if (message.accountId !== "") {
      writer.uint32(18).string(message.accountId);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): Authority_AwsAccount {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseAuthority_AwsAccount();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.partition = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.accountId = reader.string();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<Authority_AwsAccount>): Authority_AwsAccount {
    return Authority_AwsAccount.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<Authority_AwsAccount>): Authority_AwsAccount {
    const message = createBaseAuthority_AwsAccount();
    message.partition = object.partition ?? "";
    message.accountId = object.accountId ?? "";
    return message;
  },
};

function createBaseAuthority_GcpProject(): Authority_GcpProject {
  return { projectId: "" };
}

export const Authority_GcpProject = {
  encode(message: Authority_GcpProject, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.projectId !== "") {
      writer.uint32(10).string(message.projectId);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): Authority_GcpProject {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseAuthority_GcpProject();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.projectId = reader.string();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<Authority_GcpProject>): Authority_GcpProject {
    return Authority_GcpProject.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<Authority_GcpProject>): Authority_GcpProject {
    const message = createBaseAuthority_GcpProject();
    message.projectId = object.projectId ?? "";
    return message;
  },
};

function createBaseAuthority_AzureSubscription(): Authority_AzureSubscription {
  return { tenantId: "", subscriptionId: "" };
}

export const Authority_AzureSubscription = {
  encode(message: Authority_AzureSubscription, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.tenantId !== "") {
      writer.uint32(10).string(message.tenantId);
    }
    if (message.subscriptionId !== "") {
      writer.uint32(18).string(message.subscriptionId);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): Authority_AzureSubscription {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseAuthority_AzureSubscription();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.tenantId = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.subscriptionId = reader.string();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<Authority_AzureSubscription>): Authority_AzureSubscription {
    return Authority_AzureSubscription.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<Authority_AzureSubscription>): Authority_AzureSubscription {
    const message = createBaseAuthority_AzureSubscription();
    message.tenantId = object.tenantId ?? "";
    message.subscriptionId = object.subscriptionId ?? "";
    return message;
  },
};

function createBaseAuthority_SdwanController(): Authority_SdwanController {
  return { controllerId: "" };
}

export const Authority_SdwanController = {
  encode(message: Authority_SdwanController, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.controllerId !== "") {
      writer.uint32(10).string(message.controllerId);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): Authority_SdwanController {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseAuthority_SdwanController();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.controllerId = reader.string();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<Authority_SdwanController>): Authority_SdwanController {
    return Authority_SdwanController.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<Authority_SdwanController>): Authority_SdwanController {
    const message = createBaseAuthority_SdwanController();
    message.controllerId = object.controllerId ?? "";
    return message;
  },
};

function createBaseDomainIdentity(): DomainIdentity {
  return { authority: undefined, kind: 0, nativeId: "", location: undefined };
}

export const DomainIdentity = {
  encode(message: DomainIdentity, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.authority !== undefined) {
      Authority.encode(message.authority, writer.uint32(10).fork()).ldelim();
    }
    if (message.kind !== 0) {
      writer.uint32(16).int32(message.kind);
    }
    if (message.nativeId !== "") {
      writer.uint32(26).string(message.nativeId);
    }
    switch (message.location?.$case) {
      case "region":
        writer.uint32(34).string(message.location.region);
        break;
      case "global":
        DomainIdentity_Global.encode(message.location.global, writer.uint32(42).fork()).ldelim();
        break;
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): DomainIdentity {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseDomainIdentity();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.authority = Authority.decode(reader, reader.uint32());
          continue;
        case 2:
          if (tag !== 16) {
            break;
          }

          message.kind = reader.int32() as any;
          continue;
        case 3:
          if (tag !== 26) {
            break;
          }

          message.nativeId = reader.string();
          continue;
        case 4:
          if (tag !== 34) {
            break;
          }

          message.location = { $case: "region", region: reader.string() };
          continue;
        case 5:
          if (tag !== 42) {
            break;
          }

          message.location = { $case: "global", global: DomainIdentity_Global.decode(reader, reader.uint32()) };
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<DomainIdentity>): DomainIdentity {
    return DomainIdentity.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<DomainIdentity>): DomainIdentity {
    const message = createBaseDomainIdentity();
    message.authority = (object.authority !== undefined && object.authority !== null)
      ? Authority.fromPartial(object.authority)
      : undefined;
    message.kind = object.kind ?? 0;
    message.nativeId = object.nativeId ?? "";
    if (
      object.location?.$case === "region" && object.location?.region !== undefined && object.location?.region !== null
    ) {
      message.location = { $case: "region", region: object.location.region };
    }
    if (
      object.location?.$case === "global" && object.location?.global !== undefined && object.location?.global !== null
    ) {
      message.location = { $case: "global", global: DomainIdentity_Global.fromPartial(object.location.global) };
    }
    return message;
  },
};

function createBaseDomainIdentity_Global(): DomainIdentity_Global {
  return {};
}

export const DomainIdentity_Global = {
  encode(_: DomainIdentity_Global, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): DomainIdentity_Global {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseDomainIdentity_Global();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<DomainIdentity_Global>): DomainIdentity_Global {
    return DomainIdentity_Global.fromPartial(base ?? {});
  },
  fromPartial(_: DeepPartial<DomainIdentity_Global>): DomainIdentity_Global {
    const message = createBaseDomainIdentity_Global();
    return message;
  },
};

function createBaseNetworkDomain(): NetworkDomain {
  return { id: "", identity: undefined, displayName: "", labels: {}, cidrs: [] };
}

export const NetworkDomain = {
  encode(message: NetworkDomain, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.id !== "") {
      writer.uint32(10).string(message.id);
    }
    if (message.identity !== undefined) {
      DomainIdentity.encode(message.identity, writer.uint32(18).fork()).ldelim();
    }
    if (message.displayName !== "") {
      writer.uint32(26).string(message.displayName);
    }
    Object.entries(message.labels).forEach(([key, value]) => {
      NetworkDomain_LabelsEntry.encode({ key: key as any, value }, writer.uint32(34).fork()).ldelim();
    });
    for (const v of message.cidrs) {
      writer.uint32(42).string(v!);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): NetworkDomain {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseNetworkDomain();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.id = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.identity = DomainIdentity.decode(reader, reader.uint32());
          continue;
        case 3:
          if (tag !== 26) {
            break;
          }

          message.displayName = reader.string();
          continue;
        case 4:
          if (tag !== 34) {
            break;
          }

          const entry4 = NetworkDomain_LabelsEntry.decode(reader, reader.uint32());
          if (entry4.value !== undefined) {
            message.labels[entry4.key] = entry4.value;
          }
          continue;
        case 5:
          if (tag !== 42) {
            break;
          }

          message.cidrs.push(reader.string());
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<NetworkDomain>): NetworkDomain {
    return NetworkDomain.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<NetworkDomain>): NetworkDomain {
    const message = createBaseNetworkDomain();
    message.id = object.id ?? "";
    message.identity = (object.identity !== undefined && object.identity !== null)
      ? DomainIdentity.fromPartial(object.identity)
      : undefined;
    message.displayName = object.displayName ?? "";
    message.labels = Object.entries(object.labels ?? {}).reduce<{ [key: string]: string }>((acc, [key, value]) => {
      if (value !== undefined) {
        acc[key] = globalThis.String(value);
      }
      return acc;
    }, {});
    message.cidrs = object.cidrs?.map((e) => e) || [];
    return message;
  },
};

function createBaseNetworkDomain_LabelsEntry(): NetworkDomain_LabelsEntry {
  return { key: "", value: "" };
}

export const NetworkDomain_LabelsEntry = {
  encode(message: NetworkDomain_LabelsEntry, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.key !== "") {
      writer.uint32(10).string(message.key);
    }
    if (message.value !== "") {
      writer.uint32(18).string(message.value);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): NetworkDomain_LabelsEntry {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseNetworkDomain_LabelsEntry();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.key = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.value = reader.string();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<NetworkDomain_LabelsEntry>): NetworkDomain_LabelsEntry {
    return NetworkDomain_LabelsEntry.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<NetworkDomain_LabelsEntry>): NetworkDomain_LabelsEntry {
    const message = createBaseNetworkDomain_LabelsEntry();
    message.key = object.key ?? "";
    message.value = object.value ?? "";
    return message;
  },
};

function createBaseDomainQuery(): DomainQuery {
  return { authority: undefined, kind: 0, displayName: undefined, region: undefined, matchLabels: {} };
}

export const DomainQuery = {
  encode(message: DomainQuery, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.authority !== undefined) {
      Authority.encode(message.authority, writer.uint32(10).fork()).ldelim();
    }
    if (message.kind !== 0) {
      writer.uint32(16).int32(message.kind);
    }
    if (message.displayName !== undefined) {
      writer.uint32(26).string(message.displayName);
    }
    if (message.region !== undefined) {
      writer.uint32(34).string(message.region);
    }
    Object.entries(message.matchLabels).forEach(([key, value]) => {
      DomainQuery_MatchLabelsEntry.encode({ key: key as any, value }, writer.uint32(42).fork()).ldelim();
    });
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): DomainQuery {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseDomainQuery();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.authority = Authority.decode(reader, reader.uint32());
          continue;
        case 2:
          if (tag !== 16) {
            break;
          }

          message.kind = reader.int32() as any;
          continue;
        case 3:
          if (tag !== 26) {
            break;
          }

          message.displayName = reader.string();
          continue;
        case 4:
          if (tag !== 34) {
            break;
          }

          message.region = reader.string();
          continue;
        case 5:
          if (tag !== 42) {
            break;
          }

          const entry5 = DomainQuery_MatchLabelsEntry.decode(reader, reader.uint32());
          if (entry5.value !== undefined) {
            message.matchLabels[entry5.key] = entry5.value;
          }
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<DomainQuery>): DomainQuery {
    return DomainQuery.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<DomainQuery>): DomainQuery {
    const message = createBaseDomainQuery();
    message.authority = (object.authority !== undefined && object.authority !== null)
      ? Authority.fromPartial(object.authority)
      : undefined;
    message.kind = object.kind ?? 0;
    message.displayName = object.displayName ?? undefined;
    message.region = object.region ?? undefined;
    message.matchLabels = Object.entries(object.matchLabels ?? {}).reduce<{ [key: string]: string }>(
      (acc, [key, value]) => {
        if (value !== undefined) {
          acc[key] = globalThis.String(value);
        }
        return acc;
      },
      {},
    );
    return message;
  },
};

function createBaseDomainQuery_MatchLabelsEntry(): DomainQuery_MatchLabelsEntry {
  return { key: "", value: "" };
}

export const DomainQuery_MatchLabelsEntry = {
  encode(message: DomainQuery_MatchLabelsEntry, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.key !== "") {
      writer.uint32(10).string(message.key);
    }
    if (message.value !== "") {
      writer.uint32(18).string(message.value);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): DomainQuery_MatchLabelsEntry {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseDomainQuery_MatchLabelsEntry();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.key = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.value = reader.string();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<DomainQuery_MatchLabelsEntry>): DomainQuery_MatchLabelsEntry {
    return DomainQuery_MatchLabelsEntry.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<DomainQuery_MatchLabelsEntry>): DomainQuery_MatchLabelsEntry {
    const message = createBaseDomainQuery_MatchLabelsEntry();
    message.key = object.key ?? "";
    message.value = object.value ?? "";
    return message;
  },
};

function createBaseDomainSelector(): DomainSelector {
  return { target: undefined, cardinality: 0 };
}

export const DomainSelector = {
  encode(message: DomainSelector, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    switch (message.target?.$case) {
      case "domainId":
        writer.uint32(10).string(message.target.domainId);
        break;
      case "query":
        DomainQuery.encode(message.target.query, writer.uint32(18).fork()).ldelim();
        break;
    }
    if (message.cardinality !== 0) {
      writer.uint32(24).int32(message.cardinality);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): DomainSelector {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseDomainSelector();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.target = { $case: "domainId", domainId: reader.string() };
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.target = { $case: "query", query: DomainQuery.decode(reader, reader.uint32()) };
          continue;
        case 3:
          if (tag !== 24) {
            break;
          }

          message.cardinality = reader.int32() as any;
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<DomainSelector>): DomainSelector {
    return DomainSelector.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<DomainSelector>): DomainSelector {
    const message = createBaseDomainSelector();
    if (
      object.target?.$case === "domainId" && object.target?.domainId !== undefined && object.target?.domainId !== null
    ) {
      message.target = { $case: "domainId", domainId: object.target.domainId };
    }
    if (object.target?.$case === "query" && object.target?.query !== undefined && object.target?.query !== null) {
      message.target = { $case: "query", query: DomainQuery.fromPartial(object.target.query) };
    }
    message.cardinality = object.cardinality ?? 0;
    return message;
  },
};

function createBaseListNetworkDomainsRequest(): ListNetworkDomainsRequest {
  return { workspaceId: "", filter: undefined, pageSize: 0, pageToken: "" };
}

export const ListNetworkDomainsRequest = {
  encode(message: ListNetworkDomainsRequest, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.workspaceId !== "") {
      writer.uint32(10).string(message.workspaceId);
    }
    if (message.filter !== undefined) {
      DomainQuery.encode(message.filter, writer.uint32(18).fork()).ldelim();
    }
    if (message.pageSize !== 0) {
      writer.uint32(24).uint32(message.pageSize);
    }
    if (message.pageToken !== "") {
      writer.uint32(34).string(message.pageToken);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): ListNetworkDomainsRequest {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseListNetworkDomainsRequest();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.workspaceId = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.filter = DomainQuery.decode(reader, reader.uint32());
          continue;
        case 3:
          if (tag !== 24) {
            break;
          }

          message.pageSize = reader.uint32();
          continue;
        case 4:
          if (tag !== 34) {
            break;
          }

          message.pageToken = reader.string();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<ListNetworkDomainsRequest>): ListNetworkDomainsRequest {
    return ListNetworkDomainsRequest.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<ListNetworkDomainsRequest>): ListNetworkDomainsRequest {
    const message = createBaseListNetworkDomainsRequest();
    message.workspaceId = object.workspaceId ?? "";
    message.filter = (object.filter !== undefined && object.filter !== null)
      ? DomainQuery.fromPartial(object.filter)
      : undefined;
    message.pageSize = object.pageSize ?? 0;
    message.pageToken = object.pageToken ?? "";
    return message;
  },
};

function createBaseListNetworkDomainsResponse(): ListNetworkDomainsResponse {
  return { domains: [], inventoryRevision: "", nextPageToken: "" };
}

export const ListNetworkDomainsResponse = {
  encode(message: ListNetworkDomainsResponse, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    for (const v of message.domains) {
      NetworkDomain.encode(v!, writer.uint32(10).fork()).ldelim();
    }
    if (message.inventoryRevision !== "") {
      writer.uint32(18).string(message.inventoryRevision);
    }
    if (message.nextPageToken !== "") {
      writer.uint32(26).string(message.nextPageToken);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): ListNetworkDomainsResponse {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseListNetworkDomainsResponse();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.domains.push(NetworkDomain.decode(reader, reader.uint32()));
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.inventoryRevision = reader.string();
          continue;
        case 3:
          if (tag !== 26) {
            break;
          }

          message.nextPageToken = reader.string();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<ListNetworkDomainsResponse>): ListNetworkDomainsResponse {
    return ListNetworkDomainsResponse.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<ListNetworkDomainsResponse>): ListNetworkDomainsResponse {
    const message = createBaseListNetworkDomainsResponse();
    message.domains = object.domains?.map((e) => NetworkDomain.fromPartial(e)) || [];
    message.inventoryRevision = object.inventoryRevision ?? "";
    message.nextPageToken = object.nextPageToken ?? "";
    return message;
  },
};

function createBaseGetNetworkDomainRequest(): GetNetworkDomainRequest {
  return { workspaceId: "", domainId: "" };
}

export const GetNetworkDomainRequest = {
  encode(message: GetNetworkDomainRequest, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.workspaceId !== "") {
      writer.uint32(10).string(message.workspaceId);
    }
    if (message.domainId !== "") {
      writer.uint32(18).string(message.domainId);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): GetNetworkDomainRequest {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseGetNetworkDomainRequest();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.workspaceId = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.domainId = reader.string();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<GetNetworkDomainRequest>): GetNetworkDomainRequest {
    return GetNetworkDomainRequest.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<GetNetworkDomainRequest>): GetNetworkDomainRequest {
    const message = createBaseGetNetworkDomainRequest();
    message.workspaceId = object.workspaceId ?? "";
    message.domainId = object.domainId ?? "";
    return message;
  },
};

function createBaseResolveDomainSelectorRequest(): ResolveDomainSelectorRequest {
  return { workspaceId: "", selector: undefined };
}

export const ResolveDomainSelectorRequest = {
  encode(message: ResolveDomainSelectorRequest, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.workspaceId !== "") {
      writer.uint32(10).string(message.workspaceId);
    }
    if (message.selector !== undefined) {
      DomainSelector.encode(message.selector, writer.uint32(18).fork()).ldelim();
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): ResolveDomainSelectorRequest {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseResolveDomainSelectorRequest();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.workspaceId = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.selector = DomainSelector.decode(reader, reader.uint32());
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<ResolveDomainSelectorRequest>): ResolveDomainSelectorRequest {
    return ResolveDomainSelectorRequest.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<ResolveDomainSelectorRequest>): ResolveDomainSelectorRequest {
    const message = createBaseResolveDomainSelectorRequest();
    message.workspaceId = object.workspaceId ?? "";
    message.selector = (object.selector !== undefined && object.selector !== null)
      ? DomainSelector.fromPartial(object.selector)
      : undefined;
    return message;
  },
};

function createBaseResolveDomainSelectorResponse(): ResolveDomainSelectorResponse {
  return { domains: [], inventoryRevision: "" };
}

export const ResolveDomainSelectorResponse = {
  encode(message: ResolveDomainSelectorResponse, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    for (const v of message.domains) {
      NetworkDomain.encode(v!, writer.uint32(10).fork()).ldelim();
    }
    if (message.inventoryRevision !== "") {
      writer.uint32(18).string(message.inventoryRevision);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): ResolveDomainSelectorResponse {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseResolveDomainSelectorResponse();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.domains.push(NetworkDomain.decode(reader, reader.uint32()));
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.inventoryRevision = reader.string();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<ResolveDomainSelectorResponse>): ResolveDomainSelectorResponse {
    return ResolveDomainSelectorResponse.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<ResolveDomainSelectorResponse>): ResolveDomainSelectorResponse {
    const message = createBaseResolveDomainSelectorResponse();
    message.domains = object.domains?.map((e) => NetworkDomain.fromPartial(e)) || [];
    message.inventoryRevision = object.inventoryRevision ?? "";
    return message;
  },
};

function createBaseNetworkLink(): NetworkLink {
  return { id: "", connectionId: "", sourceDomainId: "", destinationDomainId: "", direction: 0 };
}

export const NetworkLink = {
  encode(message: NetworkLink, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.id !== "") {
      writer.uint32(10).string(message.id);
    }
    if (message.connectionId !== "") {
      writer.uint32(18).string(message.connectionId);
    }
    if (message.sourceDomainId !== "") {
      writer.uint32(26).string(message.sourceDomainId);
    }
    if (message.destinationDomainId !== "") {
      writer.uint32(34).string(message.destinationDomainId);
    }
    if (message.direction !== 0) {
      writer.uint32(40).int32(message.direction);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): NetworkLink {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseNetworkLink();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.id = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.connectionId = reader.string();
          continue;
        case 3:
          if (tag !== 26) {
            break;
          }

          message.sourceDomainId = reader.string();
          continue;
        case 4:
          if (tag !== 34) {
            break;
          }

          message.destinationDomainId = reader.string();
          continue;
        case 5:
          if (tag !== 40) {
            break;
          }

          message.direction = reader.int32() as any;
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<NetworkLink>): NetworkLink {
    return NetworkLink.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<NetworkLink>): NetworkLink {
    const message = createBaseNetworkLink();
    message.id = object.id ?? "";
    message.connectionId = object.connectionId ?? "";
    message.sourceDomainId = object.sourceDomainId ?? "";
    message.destinationDomainId = object.destinationDomainId ?? "";
    message.direction = object.direction ?? 0;
    return message;
  },
};

function createBasePlanNetworkConnectionRequest(): PlanNetworkConnectionRequest {
  return { workspaceId: "", source: undefined, destination: undefined, direction: 0, maxPairs: 0 };
}

export const PlanNetworkConnectionRequest = {
  encode(message: PlanNetworkConnectionRequest, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.workspaceId !== "") {
      writer.uint32(10).string(message.workspaceId);
    }
    if (message.source !== undefined) {
      DomainSelector.encode(message.source, writer.uint32(18).fork()).ldelim();
    }
    if (message.destination !== undefined) {
      DomainSelector.encode(message.destination, writer.uint32(26).fork()).ldelim();
    }
    if (message.direction !== 0) {
      writer.uint32(32).int32(message.direction);
    }
    if (message.maxPairs !== 0) {
      writer.uint32(40).uint32(message.maxPairs);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): PlanNetworkConnectionRequest {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBasePlanNetworkConnectionRequest();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.workspaceId = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.source = DomainSelector.decode(reader, reader.uint32());
          continue;
        case 3:
          if (tag !== 26) {
            break;
          }

          message.destination = DomainSelector.decode(reader, reader.uint32());
          continue;
        case 4:
          if (tag !== 32) {
            break;
          }

          message.direction = reader.int32() as any;
          continue;
        case 5:
          if (tag !== 40) {
            break;
          }

          message.maxPairs = reader.uint32();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<PlanNetworkConnectionRequest>): PlanNetworkConnectionRequest {
    return PlanNetworkConnectionRequest.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<PlanNetworkConnectionRequest>): PlanNetworkConnectionRequest {
    const message = createBasePlanNetworkConnectionRequest();
    message.workspaceId = object.workspaceId ?? "";
    message.source = (object.source !== undefined && object.source !== null)
      ? DomainSelector.fromPartial(object.source)
      : undefined;
    message.destination = (object.destination !== undefined && object.destination !== null)
      ? DomainSelector.fromPartial(object.destination)
      : undefined;
    message.direction = object.direction ?? 0;
    message.maxPairs = object.maxPairs ?? 0;
    return message;
  },
};

function createBaseKubernetesScope(): KubernetesScope {
  return { clusterId: "", namespace: "" };
}

export const KubernetesScope = {
  encode(message: KubernetesScope, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.clusterId !== "") {
      writer.uint32(10).string(message.clusterId);
    }
    if (message.namespace !== "") {
      writer.uint32(18).string(message.namespace);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): KubernetesScope {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseKubernetesScope();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.clusterId = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.namespace = reader.string();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<KubernetesScope>): KubernetesScope {
    return KubernetesScope.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<KubernetesScope>): KubernetesScope {
    const message = createBaseKubernetesScope();
    message.clusterId = object.clusterId ?? "";
    message.namespace = object.namespace ?? "";
    return message;
  },
};

function createBaseWorkload(): Workload {
  return { id: "", domainId: "", kind: 0, name: "", labels: {}, kubernetes: undefined };
}

export const Workload = {
  encode(message: Workload, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.id !== "") {
      writer.uint32(10).string(message.id);
    }
    if (message.domainId !== "") {
      writer.uint32(18).string(message.domainId);
    }
    if (message.kind !== 0) {
      writer.uint32(24).int32(message.kind);
    }
    if (message.name !== "") {
      writer.uint32(34).string(message.name);
    }
    Object.entries(message.labels).forEach(([key, value]) => {
      Workload_LabelsEntry.encode({ key: key as any, value }, writer.uint32(42).fork()).ldelim();
    });
    if (message.kubernetes !== undefined) {
      KubernetesScope.encode(message.kubernetes, writer.uint32(50).fork()).ldelim();
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): Workload {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseWorkload();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.id = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.domainId = reader.string();
          continue;
        case 3:
          if (tag !== 24) {
            break;
          }

          message.kind = reader.int32() as any;
          continue;
        case 4:
          if (tag !== 34) {
            break;
          }

          message.name = reader.string();
          continue;
        case 5:
          if (tag !== 42) {
            break;
          }

          const entry5 = Workload_LabelsEntry.decode(reader, reader.uint32());
          if (entry5.value !== undefined) {
            message.labels[entry5.key] = entry5.value;
          }
          continue;
        case 6:
          if (tag !== 50) {
            break;
          }

          message.kubernetes = KubernetesScope.decode(reader, reader.uint32());
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<Workload>): Workload {
    return Workload.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<Workload>): Workload {
    const message = createBaseWorkload();
    message.id = object.id ?? "";
    message.domainId = object.domainId ?? "";
    message.kind = object.kind ?? 0;
    message.name = object.name ?? "";
    message.labels = Object.entries(object.labels ?? {}).reduce<{ [key: string]: string }>((acc, [key, value]) => {
      if (value !== undefined) {
        acc[key] = globalThis.String(value);
      }
      return acc;
    }, {});
    message.kubernetes = (object.kubernetes !== undefined && object.kubernetes !== null)
      ? KubernetesScope.fromPartial(object.kubernetes)
      : undefined;
    return message;
  },
};

function createBaseWorkload_LabelsEntry(): Workload_LabelsEntry {
  return { key: "", value: "" };
}

export const Workload_LabelsEntry = {
  encode(message: Workload_LabelsEntry, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.key !== "") {
      writer.uint32(10).string(message.key);
    }
    if (message.value !== "") {
      writer.uint32(18).string(message.value);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): Workload_LabelsEntry {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseWorkload_LabelsEntry();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.key = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.value = reader.string();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<Workload_LabelsEntry>): Workload_LabelsEntry {
    return Workload_LabelsEntry.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<Workload_LabelsEntry>): Workload_LabelsEntry {
    const message = createBaseWorkload_LabelsEntry();
    message.key = object.key ?? "";
    message.value = object.value ?? "";
    return message;
  },
};

function createBaseLabelExpression(): LabelExpression {
  return { key: "", operator: 0, values: [] };
}

export const LabelExpression = {
  encode(message: LabelExpression, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.key !== "") {
      writer.uint32(10).string(message.key);
    }
    if (message.operator !== 0) {
      writer.uint32(16).int32(message.operator);
    }
    for (const v of message.values) {
      writer.uint32(26).string(v!);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): LabelExpression {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseLabelExpression();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.key = reader.string();
          continue;
        case 2:
          if (tag !== 16) {
            break;
          }

          message.operator = reader.int32() as any;
          continue;
        case 3:
          if (tag !== 26) {
            break;
          }

          message.values.push(reader.string());
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<LabelExpression>): LabelExpression {
    return LabelExpression.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<LabelExpression>): LabelExpression {
    const message = createBaseLabelExpression();
    message.key = object.key ?? "";
    message.operator = object.operator ?? 0;
    message.values = object.values?.map((e) => e) || [];
    return message;
  },
};

function createBaseWorkloadQuery(): WorkloadQuery {
  return { kind: 0, name: undefined, matchLabels: {}, expressions: [], kubernetes: undefined };
}

export const WorkloadQuery = {
  encode(message: WorkloadQuery, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.kind !== 0) {
      writer.uint32(8).int32(message.kind);
    }
    if (message.name !== undefined) {
      writer.uint32(18).string(message.name);
    }
    Object.entries(message.matchLabels).forEach(([key, value]) => {
      WorkloadQuery_MatchLabelsEntry.encode({ key: key as any, value }, writer.uint32(26).fork()).ldelim();
    });
    for (const v of message.expressions) {
      LabelExpression.encode(v!, writer.uint32(34).fork()).ldelim();
    }
    if (message.kubernetes !== undefined) {
      KubernetesScope.encode(message.kubernetes, writer.uint32(42).fork()).ldelim();
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): WorkloadQuery {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseWorkloadQuery();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 8) {
            break;
          }

          message.kind = reader.int32() as any;
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.name = reader.string();
          continue;
        case 3:
          if (tag !== 26) {
            break;
          }

          const entry3 = WorkloadQuery_MatchLabelsEntry.decode(reader, reader.uint32());
          if (entry3.value !== undefined) {
            message.matchLabels[entry3.key] = entry3.value;
          }
          continue;
        case 4:
          if (tag !== 34) {
            break;
          }

          message.expressions.push(LabelExpression.decode(reader, reader.uint32()));
          continue;
        case 5:
          if (tag !== 42) {
            break;
          }

          message.kubernetes = KubernetesScope.decode(reader, reader.uint32());
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<WorkloadQuery>): WorkloadQuery {
    return WorkloadQuery.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<WorkloadQuery>): WorkloadQuery {
    const message = createBaseWorkloadQuery();
    message.kind = object.kind ?? 0;
    message.name = object.name ?? undefined;
    message.matchLabels = Object.entries(object.matchLabels ?? {}).reduce<{ [key: string]: string }>(
      (acc, [key, value]) => {
        if (value !== undefined) {
          acc[key] = globalThis.String(value);
        }
        return acc;
      },
      {},
    );
    message.expressions = object.expressions?.map((e) => LabelExpression.fromPartial(e)) || [];
    message.kubernetes = (object.kubernetes !== undefined && object.kubernetes !== null)
      ? KubernetesScope.fromPartial(object.kubernetes)
      : undefined;
    return message;
  },
};

function createBaseWorkloadQuery_MatchLabelsEntry(): WorkloadQuery_MatchLabelsEntry {
  return { key: "", value: "" };
}

export const WorkloadQuery_MatchLabelsEntry = {
  encode(message: WorkloadQuery_MatchLabelsEntry, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.key !== "") {
      writer.uint32(10).string(message.key);
    }
    if (message.value !== "") {
      writer.uint32(18).string(message.value);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): WorkloadQuery_MatchLabelsEntry {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseWorkloadQuery_MatchLabelsEntry();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.key = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.value = reader.string();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<WorkloadQuery_MatchLabelsEntry>): WorkloadQuery_MatchLabelsEntry {
    return WorkloadQuery_MatchLabelsEntry.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<WorkloadQuery_MatchLabelsEntry>): WorkloadQuery_MatchLabelsEntry {
    const message = createBaseWorkloadQuery_MatchLabelsEntry();
    message.key = object.key ?? "";
    message.value = object.value ?? "";
    return message;
  },
};

function createBaseWorkloadSelector(): WorkloadSelector {
  return { target: undefined, cardinality: 0 };
}

export const WorkloadSelector = {
  encode(message: WorkloadSelector, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    switch (message.target?.$case) {
      case "workloadId":
        writer.uint32(10).string(message.target.workloadId);
        break;
      case "query":
        WorkloadQuery.encode(message.target.query, writer.uint32(18).fork()).ldelim();
        break;
    }
    if (message.cardinality !== 0) {
      writer.uint32(24).int32(message.cardinality);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): WorkloadSelector {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseWorkloadSelector();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.target = { $case: "workloadId", workloadId: reader.string() };
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.target = { $case: "query", query: WorkloadQuery.decode(reader, reader.uint32()) };
          continue;
        case 3:
          if (tag !== 24) {
            break;
          }

          message.cardinality = reader.int32() as any;
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<WorkloadSelector>): WorkloadSelector {
    return WorkloadSelector.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<WorkloadSelector>): WorkloadSelector {
    const message = createBaseWorkloadSelector();
    if (
      object.target?.$case === "workloadId" &&
      object.target?.workloadId !== undefined &&
      object.target?.workloadId !== null
    ) {
      message.target = { $case: "workloadId", workloadId: object.target.workloadId };
    }
    if (object.target?.$case === "query" && object.target?.query !== undefined && object.target?.query !== null) {
      message.target = { $case: "query", query: WorkloadQuery.fromPartial(object.target.query) };
    }
    message.cardinality = object.cardinality ?? 0;
    return message;
  },
};

function createBasePolicyRevisionRef(): PolicyRevisionRef {
  return { policyId: "", revision: "0" };
}

export const PolicyRevisionRef = {
  encode(message: PolicyRevisionRef, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.policyId !== "") {
      writer.uint32(10).string(message.policyId);
    }
    if (message.revision !== "0") {
      writer.uint32(16).uint64(message.revision);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): PolicyRevisionRef {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBasePolicyRevisionRef();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.policyId = reader.string();
          continue;
        case 2:
          if (tag !== 16) {
            break;
          }

          message.revision = longToString(reader.uint64() as Long);
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<PolicyRevisionRef>): PolicyRevisionRef {
    return PolicyRevisionRef.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<PolicyRevisionRef>): PolicyRevisionRef {
    const message = createBasePolicyRevisionRef();
    message.policyId = object.policyId ?? "";
    message.revision = object.revision ?? "0";
    return message;
  },
};

function createBasePortRange(): PortRange {
  return { first: 0, last: 0 };
}

export const PortRange = {
  encode(message: PortRange, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.first !== 0) {
      writer.uint32(8).uint32(message.first);
    }
    if (message.last !== 0) {
      writer.uint32(16).uint32(message.last);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): PortRange {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBasePortRange();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 8) {
            break;
          }

          message.first = reader.uint32();
          continue;
        case 2:
          if (tag !== 16) {
            break;
          }

          message.last = reader.uint32();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<PortRange>): PortRange {
    return PortRange.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<PortRange>): PortRange {
    const message = createBasePortRange();
    message.first = object.first ?? 0;
    message.last = object.last ?? 0;
    return message;
  },
};

function createBaseAccessRule(): AccessRule {
  return { priority: 0, action: 0, ipProtocol: undefined, ports: [] };
}

export const AccessRule = {
  encode(message: AccessRule, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.priority !== 0) {
      writer.uint32(8).uint32(message.priority);
    }
    if (message.action !== 0) {
      writer.uint32(16).int32(message.action);
    }
    if (message.ipProtocol !== undefined) {
      writer.uint32(24).uint32(message.ipProtocol);
    }
    for (const v of message.ports) {
      PortRange.encode(v!, writer.uint32(34).fork()).ldelim();
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): AccessRule {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseAccessRule();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 8) {
            break;
          }

          message.priority = reader.uint32();
          continue;
        case 2:
          if (tag !== 16) {
            break;
          }

          message.action = reader.int32() as any;
          continue;
        case 3:
          if (tag !== 24) {
            break;
          }

          message.ipProtocol = reader.uint32();
          continue;
        case 4:
          if (tag !== 34) {
            break;
          }

          message.ports.push(PortRange.decode(reader, reader.uint32()));
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<AccessRule>): AccessRule {
    return AccessRule.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<AccessRule>): AccessRule {
    const message = createBaseAccessRule();
    message.priority = object.priority ?? 0;
    message.action = object.action ?? 0;
    message.ipProtocol = object.ipProtocol ?? undefined;
    message.ports = object.ports?.map((e) => PortRange.fromPartial(e)) || [];
    return message;
  },
};

function createBaseAccessPolicyRevision(): AccessPolicyRevision {
  return { ref: undefined, defaultAction: 0, rules: [] };
}

export const AccessPolicyRevision = {
  encode(message: AccessPolicyRevision, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.ref !== undefined) {
      PolicyRevisionRef.encode(message.ref, writer.uint32(10).fork()).ldelim();
    }
    if (message.defaultAction !== 0) {
      writer.uint32(16).int32(message.defaultAction);
    }
    for (const v of message.rules) {
      AccessRule.encode(v!, writer.uint32(26).fork()).ldelim();
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): AccessPolicyRevision {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseAccessPolicyRevision();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.ref = PolicyRevisionRef.decode(reader, reader.uint32());
          continue;
        case 2:
          if (tag !== 16) {
            break;
          }

          message.defaultAction = reader.int32() as any;
          continue;
        case 3:
          if (tag !== 26) {
            break;
          }

          message.rules.push(AccessRule.decode(reader, reader.uint32()));
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<AccessPolicyRevision>): AccessPolicyRevision {
    return AccessPolicyRevision.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<AccessPolicyRevision>): AccessPolicyRevision {
    const message = createBaseAccessPolicyRevision();
    message.ref = (object.ref !== undefined && object.ref !== null)
      ? PolicyRevisionRef.fromPartial(object.ref)
      : undefined;
    message.defaultAction = object.defaultAction ?? 0;
    message.rules = object.rules?.map((e) => AccessRule.fromPartial(e)) || [];
    return message;
  },
};

function createBaseNetworkSloRevision(): NetworkSloRevision {
  return {
    ref: undefined,
    enforcement: 0,
    minBandwidthBps: undefined,
    maxLatencyMs: undefined,
    maxJitterMs: undefined,
    maxPacketLossPpm: undefined,
  };
}

export const NetworkSloRevision = {
  encode(message: NetworkSloRevision, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.ref !== undefined) {
      PolicyRevisionRef.encode(message.ref, writer.uint32(10).fork()).ldelim();
    }
    if (message.enforcement !== 0) {
      writer.uint32(16).int32(message.enforcement);
    }
    if (message.minBandwidthBps !== undefined) {
      writer.uint32(24).uint64(message.minBandwidthBps);
    }
    if (message.maxLatencyMs !== undefined) {
      writer.uint32(32).uint32(message.maxLatencyMs);
    }
    if (message.maxJitterMs !== undefined) {
      writer.uint32(40).uint32(message.maxJitterMs);
    }
    if (message.maxPacketLossPpm !== undefined) {
      writer.uint32(48).uint32(message.maxPacketLossPpm);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): NetworkSloRevision {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseNetworkSloRevision();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.ref = PolicyRevisionRef.decode(reader, reader.uint32());
          continue;
        case 2:
          if (tag !== 16) {
            break;
          }

          message.enforcement = reader.int32() as any;
          continue;
        case 3:
          if (tag !== 24) {
            break;
          }

          message.minBandwidthBps = longToString(reader.uint64() as Long);
          continue;
        case 4:
          if (tag !== 32) {
            break;
          }

          message.maxLatencyMs = reader.uint32();
          continue;
        case 5:
          if (tag !== 40) {
            break;
          }

          message.maxJitterMs = reader.uint32();
          continue;
        case 6:
          if (tag !== 48) {
            break;
          }

          message.maxPacketLossPpm = reader.uint32();
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<NetworkSloRevision>): NetworkSloRevision {
    return NetworkSloRevision.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<NetworkSloRevision>): NetworkSloRevision {
    const message = createBaseNetworkSloRevision();
    message.ref = (object.ref !== undefined && object.ref !== null)
      ? PolicyRevisionRef.fromPartial(object.ref)
      : undefined;
    message.enforcement = object.enforcement ?? 0;
    message.minBandwidthBps = object.minBandwidthBps ?? undefined;
    message.maxLatencyMs = object.maxLatencyMs ?? undefined;
    message.maxJitterMs = object.maxJitterMs ?? undefined;
    message.maxPacketLossPpm = object.maxPacketLossPpm ?? undefined;
    return message;
  },
};

function createBasePlanApplicationConnectionRequest(): PlanApplicationConnectionRequest {
  return {
    workspaceId: "",
    linkIds: [],
    source: undefined,
    destination: undefined,
    accessPolicy: undefined,
    networkSlo: undefined,
  };
}

export const PlanApplicationConnectionRequest = {
  encode(message: PlanApplicationConnectionRequest, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.workspaceId !== "") {
      writer.uint32(10).string(message.workspaceId);
    }
    for (const v of message.linkIds) {
      writer.uint32(18).string(v!);
    }
    if (message.source !== undefined) {
      WorkloadSelector.encode(message.source, writer.uint32(26).fork()).ldelim();
    }
    if (message.destination !== undefined) {
      WorkloadSelector.encode(message.destination, writer.uint32(34).fork()).ldelim();
    }
    if (message.accessPolicy !== undefined) {
      PolicyRevisionRef.encode(message.accessPolicy, writer.uint32(42).fork()).ldelim();
    }
    if (message.networkSlo !== undefined) {
      PolicyRevisionRef.encode(message.networkSlo, writer.uint32(50).fork()).ldelim();
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): PlanApplicationConnectionRequest {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBasePlanApplicationConnectionRequest();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.workspaceId = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.linkIds.push(reader.string());
          continue;
        case 3:
          if (tag !== 26) {
            break;
          }

          message.source = WorkloadSelector.decode(reader, reader.uint32());
          continue;
        case 4:
          if (tag !== 34) {
            break;
          }

          message.destination = WorkloadSelector.decode(reader, reader.uint32());
          continue;
        case 5:
          if (tag !== 42) {
            break;
          }

          message.accessPolicy = PolicyRevisionRef.decode(reader, reader.uint32());
          continue;
        case 6:
          if (tag !== 50) {
            break;
          }

          message.networkSlo = PolicyRevisionRef.decode(reader, reader.uint32());
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<PlanApplicationConnectionRequest>): PlanApplicationConnectionRequest {
    return PlanApplicationConnectionRequest.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<PlanApplicationConnectionRequest>): PlanApplicationConnectionRequest {
    const message = createBasePlanApplicationConnectionRequest();
    message.workspaceId = object.workspaceId ?? "";
    message.linkIds = object.linkIds?.map((e) => e) || [];
    message.source = (object.source !== undefined && object.source !== null)
      ? WorkloadSelector.fromPartial(object.source)
      : undefined;
    message.destination = (object.destination !== undefined && object.destination !== null)
      ? WorkloadSelector.fromPartial(object.destination)
      : undefined;
    message.accessPolicy = (object.accessPolicy !== undefined && object.accessPolicy !== null)
      ? PolicyRevisionRef.fromPartial(object.accessPolicy)
      : undefined;
    message.networkSlo = (object.networkSlo !== undefined && object.networkSlo !== null)
      ? PolicyRevisionRef.fromPartial(object.networkSlo)
      : undefined;
    return message;
  },
};

function createBasePlanDisconnectRequest(): PlanDisconnectRequest {
  return { workspaceId: "", linkIds: [] };
}

export const PlanDisconnectRequest = {
  encode(message: PlanDisconnectRequest, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.workspaceId !== "") {
      writer.uint32(10).string(message.workspaceId);
    }
    for (const v of message.linkIds) {
      writer.uint32(18).string(v!);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): PlanDisconnectRequest {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBasePlanDisconnectRequest();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.workspaceId = reader.string();
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.linkIds.push(reader.string());
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<PlanDisconnectRequest>): PlanDisconnectRequest {
    return PlanDisconnectRequest.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<PlanDisconnectRequest>): PlanDisconnectRequest {
    const message = createBasePlanDisconnectRequest();
    message.workspaceId = object.workspaceId ?? "";
    message.linkIds = object.linkIds?.map((e) => e) || [];
    return message;
  },
};

function createBasePlannedLink(): PlannedLink {
  return {
    link: undefined,
    source: undefined,
    destination: undefined,
    sourceWorkloads: [],
    destinationWorkloads: [],
    sloResult: 0,
  };
}

export const PlannedLink = {
  encode(message: PlannedLink, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.link !== undefined) {
      NetworkLink.encode(message.link, writer.uint32(10).fork()).ldelim();
    }
    if (message.source !== undefined) {
      NetworkDomain.encode(message.source, writer.uint32(18).fork()).ldelim();
    }
    if (message.destination !== undefined) {
      NetworkDomain.encode(message.destination, writer.uint32(26).fork()).ldelim();
    }
    for (const v of message.sourceWorkloads) {
      Workload.encode(v!, writer.uint32(34).fork()).ldelim();
    }
    for (const v of message.destinationWorkloads) {
      Workload.encode(v!, writer.uint32(42).fork()).ldelim();
    }
    if (message.sloResult !== 0) {
      writer.uint32(48).int32(message.sloResult);
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): PlannedLink {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBasePlannedLink();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.link = NetworkLink.decode(reader, reader.uint32());
          continue;
        case 2:
          if (tag !== 18) {
            break;
          }

          message.source = NetworkDomain.decode(reader, reader.uint32());
          continue;
        case 3:
          if (tag !== 26) {
            break;
          }

          message.destination = NetworkDomain.decode(reader, reader.uint32());
          continue;
        case 4:
          if (tag !== 34) {
            break;
          }

          message.sourceWorkloads.push(Workload.decode(reader, reader.uint32()));
          continue;
        case 5:
          if (tag !== 42) {
            break;
          }

          message.destinationWorkloads.push(Workload.decode(reader, reader.uint32()));
          continue;
        case 6:
          if (tag !== 48) {
            break;
          }

          message.sloResult = reader.int32() as any;
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<PlannedLink>): PlannedLink {
    return PlannedLink.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<PlannedLink>): PlannedLink {
    const message = createBasePlannedLink();
    message.link = (object.link !== undefined && object.link !== null)
      ? NetworkLink.fromPartial(object.link)
      : undefined;
    message.source = (object.source !== undefined && object.source !== null)
      ? NetworkDomain.fromPartial(object.source)
      : undefined;
    message.destination = (object.destination !== undefined && object.destination !== null)
      ? NetworkDomain.fromPartial(object.destination)
      : undefined;
    message.sourceWorkloads = object.sourceWorkloads?.map((e) => Workload.fromPartial(e)) || [];
    message.destinationWorkloads = object.destinationWorkloads?.map((e) => Workload.fromPartial(e)) || [];
    message.sloResult = object.sloResult ?? 0;
    return message;
  },
};

function createBasePlan(): Plan {
  return { inventoryRevision: "", kind: 0, links: [], accessPolicy: undefined, networkSlo: undefined };
}

export const Plan = {
  encode(message: Plan, writer: _m0.Writer = _m0.Writer.create()): _m0.Writer {
    if (message.inventoryRevision !== "") {
      writer.uint32(10).string(message.inventoryRevision);
    }
    if (message.kind !== 0) {
      writer.uint32(16).int32(message.kind);
    }
    for (const v of message.links) {
      PlannedLink.encode(v!, writer.uint32(26).fork()).ldelim();
    }
    if (message.accessPolicy !== undefined) {
      AccessPolicyRevision.encode(message.accessPolicy, writer.uint32(34).fork()).ldelim();
    }
    if (message.networkSlo !== undefined) {
      NetworkSloRevision.encode(message.networkSlo, writer.uint32(42).fork()).ldelim();
    }
    return writer;
  },

  decode(input: _m0.Reader | Uint8Array, length?: number): Plan {
    const reader = input instanceof _m0.Reader ? input : _m0.Reader.create(input);
    let end = length === undefined ? reader.len : reader.pos + length;
    const message = createBasePlan();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          if (tag !== 10) {
            break;
          }

          message.inventoryRevision = reader.string();
          continue;
        case 2:
          if (tag !== 16) {
            break;
          }

          message.kind = reader.int32() as any;
          continue;
        case 3:
          if (tag !== 26) {
            break;
          }

          message.links.push(PlannedLink.decode(reader, reader.uint32()));
          continue;
        case 4:
          if (tag !== 34) {
            break;
          }

          message.accessPolicy = AccessPolicyRevision.decode(reader, reader.uint32());
          continue;
        case 5:
          if (tag !== 42) {
            break;
          }

          message.networkSlo = NetworkSloRevision.decode(reader, reader.uint32());
          continue;
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skipType(tag & 7);
    }
    return message;
  },

  create(base?: DeepPartial<Plan>): Plan {
    return Plan.fromPartial(base ?? {});
  },
  fromPartial(object: DeepPartial<Plan>): Plan {
    const message = createBasePlan();
    message.inventoryRevision = object.inventoryRevision ?? "";
    message.kind = object.kind ?? 0;
    message.links = object.links?.map((e) => PlannedLink.fromPartial(e)) || [];
    message.accessPolicy = (object.accessPolicy !== undefined && object.accessPolicy !== null)
      ? AccessPolicyRevision.fromPartial(object.accessPolicy)
      : undefined;
    message.networkSlo = (object.networkSlo !== undefined && object.networkSlo !== null)
      ? NetworkSloRevision.fromPartial(object.networkSlo)
      : undefined;
    return message;
  },
};

export type InventoryServiceDefinition = typeof InventoryServiceDefinition;
export const InventoryServiceDefinition = {
  name: "InventoryService",
  fullName: "awi.networking.v2.InventoryService",
  methods: {
    listNetworkDomains: {
      name: "ListNetworkDomains",
      requestType: ListNetworkDomainsRequest,
      requestStream: false,
      responseType: ListNetworkDomainsResponse,
      responseStream: false,
      options: {},
    },
    getNetworkDomain: {
      name: "GetNetworkDomain",
      requestType: GetNetworkDomainRequest,
      requestStream: false,
      responseType: NetworkDomain,
      responseStream: false,
      options: {},
    },
    resolveDomainSelector: {
      name: "ResolveDomainSelector",
      requestType: ResolveDomainSelectorRequest,
      requestStream: false,
      responseType: ResolveDomainSelectorResponse,
      responseStream: false,
      options: {},
    },
  },
} as const;

export interface InventoryServiceImplementation<CallContextExt = {}> {
  listNetworkDomains(
    request: ListNetworkDomainsRequest,
    context: CallContext & CallContextExt,
  ): Promise<DeepPartial<ListNetworkDomainsResponse>>;
  getNetworkDomain(
    request: GetNetworkDomainRequest,
    context: CallContext & CallContextExt,
  ): Promise<DeepPartial<NetworkDomain>>;
  resolveDomainSelector(
    request: ResolveDomainSelectorRequest,
    context: CallContext & CallContextExt,
  ): Promise<DeepPartial<ResolveDomainSelectorResponse>>;
}

export interface InventoryServiceClient<CallOptionsExt = {}> {
  listNetworkDomains(
    request: DeepPartial<ListNetworkDomainsRequest>,
    options?: CallOptions & CallOptionsExt,
  ): Promise<ListNetworkDomainsResponse>;
  getNetworkDomain(
    request: DeepPartial<GetNetworkDomainRequest>,
    options?: CallOptions & CallOptionsExt,
  ): Promise<NetworkDomain>;
  resolveDomainSelector(
    request: DeepPartial<ResolveDomainSelectorRequest>,
    options?: CallOptions & CallOptionsExt,
  ): Promise<ResolveDomainSelectorResponse>;
}

export type ConnectivityServiceDefinition = typeof ConnectivityServiceDefinition;
export const ConnectivityServiceDefinition = {
  name: "ConnectivityService",
  fullName: "awi.networking.v2.ConnectivityService",
  methods: {
    planNetworkConnection: {
      name: "PlanNetworkConnection",
      requestType: PlanNetworkConnectionRequest,
      requestStream: false,
      responseType: Plan,
      responseStream: false,
      options: {},
    },
    planApplicationConnection: {
      name: "PlanApplicationConnection",
      requestType: PlanApplicationConnectionRequest,
      requestStream: false,
      responseType: Plan,
      responseStream: false,
      options: {},
    },
    planDisconnect: {
      name: "PlanDisconnect",
      requestType: PlanDisconnectRequest,
      requestStream: false,
      responseType: Plan,
      responseStream: false,
      options: {},
    },
  },
} as const;

export interface ConnectivityServiceImplementation<CallContextExt = {}> {
  planNetworkConnection(
    request: PlanNetworkConnectionRequest,
    context: CallContext & CallContextExt,
  ): Promise<DeepPartial<Plan>>;
  planApplicationConnection(
    request: PlanApplicationConnectionRequest,
    context: CallContext & CallContextExt,
  ): Promise<DeepPartial<Plan>>;
  planDisconnect(request: PlanDisconnectRequest, context: CallContext & CallContextExt): Promise<DeepPartial<Plan>>;
}

export interface ConnectivityServiceClient<CallOptionsExt = {}> {
  planNetworkConnection(
    request: DeepPartial<PlanNetworkConnectionRequest>,
    options?: CallOptions & CallOptionsExt,
  ): Promise<Plan>;
  planApplicationConnection(
    request: DeepPartial<PlanApplicationConnectionRequest>,
    options?: CallOptions & CallOptionsExt,
  ): Promise<Plan>;
  planDisconnect(request: DeepPartial<PlanDisconnectRequest>, options?: CallOptions & CallOptionsExt): Promise<Plan>;
}

type Builtin = Date | Function | Uint8Array | string | number | boolean | undefined;

export type DeepPartial<T> = T extends Builtin ? T
  : T extends globalThis.Array<infer U> ? globalThis.Array<DeepPartial<U>>
  : T extends ReadonlyArray<infer U> ? ReadonlyArray<DeepPartial<U>>
  : T extends { $case: string } ? { [K in keyof Omit<T, "$case">]?: DeepPartial<T[K]> } & { $case: T["$case"] }
  : T extends {} ? { [K in keyof T]?: DeepPartial<T[K]> }
  : Partial<T>;

function longToString(long: Long) {
  return long.toString();
}

if (_m0.util.Long !== Long) {
  _m0.util.Long = Long as any;
  _m0.configure();
}
