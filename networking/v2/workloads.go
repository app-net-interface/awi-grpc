package networkingv2

import (
	"sort"

	pb "github.com/app-net-interface/awi-grpc/pb/networking/v2"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
)

func (i *inventory) workloadIndex() (map[string][]*pb.Workload, error) {
	index := make(map[string][]*pb.Workload)
	seen := make(map[string]bool, len(i.Workloads))
	for _, workload := range i.Workloads {
		if !isIdentifier(workload.GetId()) || seen[workload.GetId()] || i.domains[workload.GetDomainId()] == nil ||
			!validWorkloadScope(workload.GetKind(), workload.GetKubernetes()) {
			return nil, status.Error(codes.Internal, "backend returned invalid or duplicate workloads")
		}
		seen[workload.Id] = true
		index[workload.DomainId] = append(index[workload.DomainId], workload)
	}
	return index, nil
}

func validWorkloadScope(kind pb.WorkloadKind, scope *pb.KubernetesScope) bool {
	switch kind {
	case pb.WorkloadKind_WORKLOAD_KIND_POD, pb.WorkloadKind_WORKLOAD_KIND_SERVICE:
		return isIdentifier(scope.GetClusterId()) && isIdentifier(scope.GetNamespace())
	case pb.WorkloadKind_WORKLOAD_KIND_VM, pb.WorkloadKind_WORKLOAD_KIND_SUBNET:
		return scope == nil
	default:
		return false
	}
}

func resolveWorkloads(workloads []*pb.Workload, selector *pb.WorkloadSelector) ([]*pb.Workload, error) {
	if err := validateCardinality(selector.GetCardinality()); err != nil {
		return nil, err
	}
	var matches []*pb.Workload
	switch target := selector.GetTarget().(type) {
	case *pb.WorkloadSelector_WorkloadId:
		if !isIdentifier(target.WorkloadId) || selector.GetCardinality() != pb.Cardinality_CARDINALITY_EXACTLY_ONE {
			return nil, status.Error(codes.InvalidArgument, "exact workload selection requires an ID and EXACTLY_ONE")
		}
		for _, workload := range workloads {
			if workload.Id == target.WorkloadId {
				return []*pb.Workload{workload}, nil
			}
		}
	case *pb.WorkloadSelector_Query:
		query := target.Query
		if err := validateWorkloadQuery(query); err != nil {
			return nil, err
		}
		for _, workload := range workloads {
			if workload.Kind == query.Kind && (query.Name == nil || workload.Name == query.GetName()) &&
				workload.GetKubernetes().GetClusterId() == query.GetKubernetes().GetClusterId() &&
				workload.GetKubernetes().GetNamespace() == query.GetKubernetes().GetNamespace() &&
				matchLabels(query.MatchLabels, workload.Labels) && matchExpressions(query.Expressions, workload.Labels) {
				matches = append(matches, workload)
			}
		}
	default:
		return nil, status.Error(codes.InvalidArgument, "workload selector target is required")
	}
	sort.Slice(matches, func(a, b int) bool { return matches[a].Id < matches[b].Id })
	return matches, checkMatchCount(len(matches), selector.GetCardinality())
}

func validateWorkloadQuery(query *pb.WorkloadQuery) error {
	if !validWorkloadScope(query.GetKind(), query.GetKubernetes()) {
		return status.Error(codes.InvalidArgument, "workload query requires a valid kind and Kubernetes scope")
	}
	if query.Name != nil && !isIdentifier(query.GetName()) {
		return status.Error(codes.InvalidArgument, "workload query name must be nonempty when specified")
	}
	for _, expression := range query.Expressions {
		if !isIdentifier(expression.GetKey()) {
			return status.Error(codes.InvalidArgument, "label expression key is required")
		}
		switch expression.Operator {
		case pb.LabelExpression_OPERATOR_IN, pb.LabelExpression_OPERATOR_NOT_IN:
			if len(expression.Values) == 0 {
				return status.Error(codes.InvalidArgument, "IN and NOT_IN require label values")
			}
		case pb.LabelExpression_OPERATOR_EXISTS, pb.LabelExpression_OPERATOR_DOES_NOT_EXIST:
			if len(expression.Values) != 0 {
				return status.Error(codes.InvalidArgument, "EXISTS and DOES_NOT_EXIST take no label values")
			}
		default:
			return status.Error(codes.InvalidArgument, "unknown label expression operator")
		}
	}
	return nil
}

func matchExpressions(expressions []*pb.LabelExpression, labels map[string]string) bool {
	for _, expression := range expressions {
		value, exists := labels[expression.Key]
		found := false
		for _, candidate := range expression.Values {
			if value == candidate {
				found = true
				break
			}
		}
		switch expression.Operator {
		case pb.LabelExpression_OPERATOR_IN:
			if !exists || !found {
				return false
			}
		case pb.LabelExpression_OPERATOR_NOT_IN:
			if !exists || found {
				return false
			}
		case pb.LabelExpression_OPERATOR_EXISTS:
			if !exists {
				return false
			}
		case pb.LabelExpression_OPERATOR_DOES_NOT_EXIST:
			if exists {
				return false
			}
		}
	}
	return true
}
