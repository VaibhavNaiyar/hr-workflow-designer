# HR Workflow Designer

A production-quality, zero-backend HR Workflow Designer built for the **Tredence Analytics** internship case study.

---

## 1. How to Run

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 2. Architecture Overview

```
hr-workflow-designer/
├── src/
│   ├── types.ts                    # All TypeScript interfaces & enums (single source of truth)
│   ├── App.tsx                     # Root component — wires together all panels
│   ├── index.css                   # Tailwind v4 import + global resets
│   │
│   ├── store/
│   │   └── useWorkflowStore.ts     # Zustand + Immer store — all state & actions
│   │
│   ├── nodes/
│   │   ├── StartNode.tsx           # Visually distinct React Flow node component
│   │   ├── TaskNode.tsx
│   │   ├── ApprovalNode.tsx
│   │   ├── AutomatedStepNode.tsx
│   │   ├── EndNode.tsx
│   │   └── index.ts                # Exports nodeTypes constant for React Flow
│   │
│   ├── services/
│   │   └── mockApi.ts              # Pure TS mock service — swap for real API here only
│   │
│   ├── hooks/
│   │   ├── useAutomations.ts       # Fetches automation actions, handles loading/error
│   │   ├── useSimulation.ts        # Manages simulate() call lifecycle
│   │   └── useDragDrop.ts          # Encapsulates all drag-and-drop logic
│   │
│   └── components/
│       ├── Toolbar.tsx             # Top bar: run, export, import, toggle sim panel
│       ├── NodePalette.tsx         # Left panel: draggable node type cards
│       ├── WorkflowCanvas.tsx      # Center: React Flow instance with full event wiring
│       ├── NodeConfigPanel.tsx     # Right: reads selectedNode, renders form via registry
│       ├── SimulationPanel.tsx     # Bottom: execution log with step-by-step display
│       └── forms/
│           ├── types.ts            # NodeFormProps interface
│           ├── NodeFormRegistry.ts # The registry — zero switch statements
│           ├── StartNodeForm.tsx
│           ├── TaskNodeForm.tsx
│           ├── ApprovalNodeForm.tsx
│           ├── AutomatedStepNodeForm.tsx
│           ├── EndNodeForm.tsx
│           └── shared/
│               ├── FormField.tsx      # Label + children layout helper
│               └── KeyValueField.tsx  # Add/remove key-value pair component
```

---

## 3. The NodeFormRegistry Pattern

`NodeFormRegistry` is a plain `Record<NodeType, React.FC<NodeFormProps>>`:

```ts
export const NodeFormRegistry: Record<NodeType, React.FC<NodeFormProps>> = {
  [NodeType.START]:          StartNodeForm,
  [NodeType.TASK]:           TaskNodeForm,
  [NodeType.APPROVAL]:       ApprovalNodeForm,
  [NodeType.AUTOMATED_STEP]: AutomatedStepNodeForm,
  [NodeType.END]:            EndNodeForm,
};
```

**Why zero switch statements?**

A `switch` on `NodeType` must be updated in every file that branches on it — the form renderer, the canvas renderer, the store's default data factory, etc. This violates the Open/Closed Principle and creates shotgun surgery across the codebase.

With the registry, `NodeConfigPanel` just does:

```ts
const FormComponent = NodeFormRegistry[selectedNode.data.type];
return <FormComponent nodeId={...} data={...} onChange={...} />;
```

**Adding a new node type in one line:**

1. Add `MY_TYPE = 'MY_TYPE'` to the `NodeType` enum — TypeScript immediately flags every exhaustive `Record<NodeType, ...>` as incomplete.
2. Create `MyTypeNode.tsx` and `MyTypeNodeForm.tsx`.
3. In `NodeFormRegistry.ts`, insert: `[NodeType.MY_TYPE]: MyTypeNodeForm`
4. In `nodes/index.ts`, insert: `[NodeType.MY_TYPE]: MyTypeNode`
5. In `useWorkflowStore.ts`, insert the default data factory into `defaultDataMap`.

The TypeScript compiler enforces completeness — no silent omissions at runtime.

---

## 4. Why Zustand over Redux

| | Zustand | Redux Toolkit |
|---|---|---|
| Boilerplate | Near zero | Slices, reducers, actions, selectors |
| Immer | Built-in via middleware | Built-in but extra wiring |
| Derived state | Plain selector functions | `createSelector` required |
| Bundle size | ~3 KB | ~16 KB |
| DevTools | Supported | Supported |

Zustand's store is a single hook. Derived selectors are plain functions:

```ts
const selectedNode = nodes.find(n => n.id === selectedNodeId);
```

No `createSelector`, no action creators, no boilerplate — just TypeScript.

---

## 5. How BFS Simulation Works

`simulate()` in `mockApi.ts` runs two passes:

**Pass 1 — Validation:**
- Exactly one `START` node must exist.
- At least one `END` node must exist.
- Build adjacency list and in-degree map from edges.
- BFS from `START` — unreachable nodes are flagged as disconnected.
- Kahn's topological sort (Kahn's algorithm) — if processed count < total nodes, a cycle exists.

**Pass 2 — Execution Log (only when valid):**
- BFS from `START` following edge connections.
- Each visited node produces a `SimulationStep { nodeId, nodeType, label, status, message }`.
- Status is `complete`; messages describe what each node type does in the workflow.
- Steps are ordered by BFS traversal depth (nearest to Start first).

Result: `SimulationResult { steps, errors, isValid }` rendered live in `SimulationPanel`.

---

## 6. Migration Path

### mockApi.ts → Real FastAPI Backend

`mockApi.ts` is the **only file** callers depend on. Its public contract:

```ts
getAutomations(): Promise<AutomationAction[]>
simulate(graph: SerializedGraph): Promise<SimulationResult>
```

To migrate, replace only the implementations:

```ts
// Before (mock)
export async function getAutomations(): Promise<AutomationAction[]> {
  await delay(300);
  return MOCK_AUTOMATIONS;
}

// After (real FastAPI)
export async function getAutomations(): Promise<AutomationAction[]> {
  const res = await fetch('/api/automations', {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<AutomationAction[]>;
}
```

The FastAPI backend exposes:
- `GET /api/automations` → `AutomationAction[]`
- `POST /api/simulate` with body `SerializedGraph` → `SimulationResult`
- `POST /api/workflows` → save graph to PostgreSQL
- `GET /api/workflows/{id}` → hydrate store via `restoreGraph()`

### Scaling to Kubernetes

| Concern | Solution |
|---|---|
| Frontend | Static assets via Nginx sidecar or CDN (CloudFront / Vercel) |
| FastAPI service | Containerize → K8s Deployment + HPA on CPU/RPS |
| Heavy simulation | Offload to Celery worker queue (Redis broker) for large graphs |
| Persistence | PostgreSQL (RDS) — store `SerializedGraph` as JSONB |
| Auth | JWT from Okta/Auth0 injected via `Authorization` header |
| CI/CD | GitHub Actions → Docker build → push to ECR → `kubectl rollout restart` |

The frontend is already architecture-ready: all API calls are centralized in `mockApi.ts`, Zustand's `restoreGraph` action hydrates from any JSON source, and there is no business logic in component bodies.
