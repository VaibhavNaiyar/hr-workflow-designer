/**
 * mockApi.ts — Pure TypeScript mock service.
 *
 * Swap-out contract: every function must remain async and return the same shape.
 * To migrate to a real FastAPI backend, replace only this file.
 * All callers depend on the function signatures, not the implementation.
 */

import type { AutomationAction, SerializedGraph, SimulationResult, SimulationStep } from '../types';
import { NodeType } from '../types';

// ─── Artificial latency helper ────────────────────────────────────────────────

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_AUTOMATIONS: AutomationAction[] = [
  {
    id: 'send_email',
    label: 'Send Email Notification',
    params: ['recipient', 'subject', 'template'],
  },
  {
    id: 'create_jira_ticket',
    label: 'Create Jira Ticket',
    params: ['project_key', 'issue_type', 'summary'],
  },
  {
    id: 'provision_access',
    label: 'Provision System Access',
    params: ['system', 'role', 'expiry_days'],
  },
  {
    id: 'slack_notify',
    label: 'Send Slack Message',
    params: ['channel', 'message'],
  },
  {
    id: 'update_hris',
    label: 'Update HRIS Record',
    params: ['field', 'value'],
  },
  {
    id: 'generate_report',
    label: 'Generate Compliance Report',
    params: ['report_type'],
  },
];

// ─── API Functions ────────────────────────────────────────────────────────────

export async function getAutomations(): Promise<AutomationAction[]> {
  await delay(300);
  return structuredClone(MOCK_AUTOMATIONS);
}

// ─── BFS Simulation ───────────────────────────────────────────────────────────

export async function simulate(graph: SerializedGraph): Promise<SimulationResult> {
  await delay(600);

  const errors: string[] = [];
  const steps: SimulationStep[] = [];

  const { nodes, edges } = graph;

  // ── Validation pass ──────────────────────────────────────────────────────

  const startNodes = nodes.filter((n) => n.data.type === NodeType.START);
  const endNodes = nodes.filter((n) => n.data.type === NodeType.END);

  if (startNodes.length === 0) {
    errors.push('Workflow must have exactly one Start node.');
  }
  if (startNodes.length > 1) {
    errors.push(`Found ${startNodes.length} Start nodes — only one is allowed.`);
  }
  if (endNodes.length === 0) {
    errors.push('Workflow must have at least one End node.');
  }

  // Build adjacency map
  const adjacency = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const node of nodes) {
    adjacency.set(node.id, []);
    inDegree.set(node.id, 0);
  }

  for (const edge of edges) {
    adjacency.get(edge.source)?.push(edge.target);
    inDegree.set(edge.target, (inDegree.get(edge.target) ?? 0) + 1);
  }

  // Disconnected node detection
  const allNodeIds = new Set(nodes.map((n) => n.id));
  const reachable = new Set<string>();

  if (startNodes.length >= 1) {
    const queue: string[] = [startNodes[0].id];
    reachable.add(startNodes[0].id);
    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const neighbor of adjacency.get(current) ?? []) {
        if (!reachable.has(neighbor)) {
          reachable.add(neighbor);
          queue.push(neighbor);
        }
      }
    }

    const disconnected = [...allNodeIds].filter((id) => !reachable.has(id));
    for (const id of disconnected) {
      const node = nodes.find((n) => n.id === id);
      errors.push(`Node "${node?.data.label ?? id}" is disconnected from the workflow.`);
    }
  }

  // Cycle detection via topological sort (Kahn's algorithm)
  const tempInDegree = new Map(inDegree);
  const topoQueue: string[] = [];
  const topoOrder: string[] = [];

  for (const [id, deg] of tempInDegree) {
    if (deg === 0) topoQueue.push(id);
  }

  while (topoQueue.length > 0) {
    const node = topoQueue.shift()!;
    topoOrder.push(node);
    for (const neighbor of adjacency.get(node) ?? []) {
      const newDeg = (tempInDegree.get(neighbor) ?? 0) - 1;
      tempInDegree.set(neighbor, newDeg);
      if (newDeg === 0) topoQueue.push(neighbor);
    }
  }

  if (topoOrder.length !== nodes.length) {
    errors.push('Cycle detected in workflow — remove circular connections.');
  }

  // ── Build execution log via BFS from Start ───────────────────────────────

  if (startNodes.length === 1 && errors.length === 0) {
    const visited = new Set<string>();
    const bfsQueue: string[] = [startNodes[0].id];
    visited.add(startNodes[0].id);

    while (bfsQueue.length > 0) {
      const nodeId = bfsQueue.shift()!;
      const node = nodes.find((n) => n.id === nodeId);
      if (!node) continue;

      const step: SimulationStep = {
        nodeId: node.id,
        nodeType: node.data.type,
        label: node.data.label,
        status: 'complete',
        message: buildStepMessage(node.data.type, node.data.label),
      };

      steps.push(step);

      for (const neighborId of adjacency.get(nodeId) ?? []) {
        if (!visited.has(neighborId)) {
          visited.add(neighborId);
          bfsQueue.push(neighborId);
        }
      }
    }
  }

  return {
    steps,
    errors,
    isValid: errors.length === 0,
  };
}

function buildStepMessage(type: NodeType, label: string): string {
  const messages: Record<NodeType, string> = {
    [NodeType.START]: `Workflow triggered by "${label}" event. Initializing execution context.`,
    [NodeType.TASK]: `Task "${label}" assigned and queued. Awaiting assignee action.`,
    [NodeType.APPROVAL]: `Approval gate "${label}" invoked. Routing to approvers for review.`,
    [NodeType.AUTOMATED_STEP]: `Automation "${label}" dispatched to execution engine. Awaiting callback.`,
    [NodeType.END]: `Workflow reached terminal node "${label}". Finalizing and notifying stakeholders.`,
  };
  return messages[type];
}
