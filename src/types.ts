import type { Node, Edge } from 'reactflow';

// ─── Node Type Enum ───────────────────────────────────────────────────────────

export enum NodeType {
  START = 'START',
  TASK = 'TASK',
  APPROVAL = 'APPROVAL',
  AUTOMATED_STEP = 'AUTOMATED_STEP',
  END = 'END',
}

// ─── Per-Node Data Shapes ─────────────────────────────────────────────────────

export interface StartNodeData {
  type: NodeType.START;
  label: string;
  triggerEvent: string;
  description: string;
}

export interface TaskNodeData {
  type: NodeType.TASK;
  label: string;
  assignee: string;
  dueInDays: number;
  priority: 'low' | 'medium' | 'high';
  description: string;
  metadata: Record<string, string>;
}

export interface ApprovalNodeData {
  type: NodeType.APPROVAL;
  label: string;
  approvers: string[];
  approvalThreshold: number;
  escalationAfterDays: number;
  description: string;
}

export interface AutomatedStepNodeData {
  type: NodeType.AUTOMATED_STEP;
  label: string;
  actionId: string;
  actionLabel: string;
  paramValues: Record<string, string>;
  retryOnFailure: boolean;
  description: string;
}

export interface EndNodeData {
  type: NodeType.END;
  label: string;
  outcome: 'success' | 'failure' | 'cancelled';
  notifyOnComplete: boolean;
  description: string;
}

// ─── Discriminated Union ──────────────────────────────────────────────────────

export type AnyNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedStepNodeData
  | EndNodeData;

export type WorkflowNode =
  | Node<StartNodeData, NodeType.START>
  | Node<TaskNodeData, NodeType.TASK>
  | Node<ApprovalNodeData, NodeType.APPROVAL>
  | Node<AutomatedStepNodeData, NodeType.AUTOMATED_STEP>
  | Node<EndNodeData, NodeType.END>;

// ─── Automation ───────────────────────────────────────────────────────────────

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

// ─── Simulation ───────────────────────────────────────────────────────────────

export type SimulationStatus = 'pending' | 'running' | 'complete' | 'error';

export interface SimulationStep {
  nodeId: string;
  nodeType: NodeType;
  label: string;
  status: SimulationStatus;
  message: string;
}

export interface SimulationResult {
  steps: SimulationStep[];
  errors: string[];
  isValid: boolean;
}

// ─── Serialized Graph ─────────────────────────────────────────────────────────

export interface SerializedGraph {
  nodes: WorkflowNode[];
  edges: Edge[];
}

// ─── Validation Error ─────────────────────────────────────────────────────────

export interface NodeValidationError {
  nodeId: string;
  message: string;
}
