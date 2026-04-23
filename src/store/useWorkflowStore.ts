import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { addEdge, applyNodeChanges, applyEdgeChanges } from 'reactflow';
import type { Edge, Connection, NodeChange, EdgeChange, XYPosition } from 'reactflow';
import {
  NodeType,
  type WorkflowNode,
  type AnyNodeData,
  type SerializedGraph,
  type StartNodeData,
  type TaskNodeData,
  type ApprovalNodeData,
  type AutomatedStepNodeData,
  type EndNodeData,
} from '../types';

// ─── Default Data Factories ───────────────────────────────────────────────────

const defaultDataMap: {
  [K in NodeType]: () => Extract<AnyNodeData, { type: K }>;
} = {
  [NodeType.START]: (): StartNodeData => ({
    type: NodeType.START,
    label: 'Start',
    triggerEvent: 'employee_onboarded',
    description: '',
  }),
  [NodeType.TASK]: (): TaskNodeData => ({
    type: NodeType.TASK,
    label: 'New Task',
    assignee: '',
    dueInDays: 3,
    priority: 'medium',
    description: '',
    metadata: {},
  }),
  [NodeType.APPROVAL]: (): ApprovalNodeData => ({
    type: NodeType.APPROVAL,
    label: 'Approval Gate',
    approvers: [],
    approvalThreshold: 1,
    escalationAfterDays: 5,
    description: '',
  }),
  [NodeType.AUTOMATED_STEP]: (): AutomatedStepNodeData => ({
    type: NodeType.AUTOMATED_STEP,
    label: 'Automated Step',
    actionId: '',
    actionLabel: '',
    paramValues: {},
    retryOnFailure: true,
    description: '',
  }),
  [NodeType.END]: (): EndNodeData => ({
    type: NodeType.END,
    label: 'End',
    outcome: 'success',
    notifyOnComplete: true,
    description: '',
  }),
};

let nodeCounter = 1;

// ─── Store Shape ──────────────────────────────────────────────────────────────

interface WorkflowState {
  nodes: WorkflowNode[];
  edges: Edge[];
  selectedNodeId: string | null;

  // Node actions
  addNode: (type: NodeType, position: XYPosition) => void;
  updateNode: (id: string, data: Partial<AnyNodeData>) => void;
  deleteNode: (id: string) => void;
  applyNodeChanges: (changes: NodeChange[]) => void;

  // Edge actions
  setEdges: (edges: Edge[]) => void;
  addEdgeFromConnection: (connection: Connection) => void;
  applyEdgeChanges: (changes: EdgeChange[]) => void;
  deleteEdge: (id: string) => void;

  // Selection
  selectNode: (id: string | null) => void;

  // Serialization
  getSerializedGraph: () => SerializedGraph;

  // Import
  restoreGraph: (graph: SerializedGraph) => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useWorkflowStore = create<WorkflowState>()(
  immer((set, get) => ({
    nodes: [],
    edges: [],
    selectedNodeId: null,

    addNode: (type, position) => {
      const id = `${type.toLowerCase()}-${nodeCounter++}`;
      const data = defaultDataMap[type]();

      const newNode = {
        id,
        type,
        position,
        data,
        selected: false,
      } as WorkflowNode;

      set((state) => {
        state.nodes.push(newNode);
      });
    },

    updateNode: (id, data) => {
      set((state) => {
        const node = state.nodes.find((n) => n.id === id);
        if (node) {
          Object.assign(node.data, data);
        }
      });
    },

    deleteNode: (id) => {
      set((state) => {
        state.nodes = state.nodes.filter((n) => n.id !== id);
        state.edges = state.edges.filter(
          (e) => e.source !== id && e.target !== id
        );
        if (state.selectedNodeId === id) {
          state.selectedNodeId = null;
        }
      });
    },

    applyNodeChanges: (changes) => {
      set((state) => {
        state.nodes = applyNodeChanges(changes, state.nodes) as WorkflowNode[];
      });
    },

    setEdges: (edges) => {
      set((state) => {
        state.edges = edges;
      });
    },

    addEdgeFromConnection: (connection) => {
      set((state) => {
        state.edges = addEdge(
          { ...connection, animated: true },
          state.edges
        );
      });
    },

    applyEdgeChanges: (changes) => {
      set((state) => {
        state.edges = applyEdgeChanges(changes, state.edges);
      });
    },

    deleteEdge: (id) => {
      set((state) => {
        state.edges = state.edges.filter((e) => e.id !== id);
      });
    },

    selectNode: (id) => {
      set((state) => {
        state.selectedNodeId = id;
      });
    },

    getSerializedGraph: () => {
      const { nodes, edges } = get();
      return { nodes, edges };
    },

    restoreGraph: (graph) => {
      set((state) => {
        state.nodes = graph.nodes;
        state.edges = graph.edges;
        state.selectedNodeId = null;
      });
    },
  }))
);
