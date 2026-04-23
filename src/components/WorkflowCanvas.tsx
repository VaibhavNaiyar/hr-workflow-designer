import React, { useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  SelectionMode,
} from 'reactflow';
import type { NodeChange, EdgeChange, Connection } from 'reactflow';
import 'reactflow/dist/style.css';

import { useWorkflowStore } from '../store/useWorkflowStore';
import { nodeTypes } from '../nodes';
import { useDragDrop } from '../hooks/useDragDrop';

interface WorkflowCanvasProps {
  showMinimap?: boolean;
}

const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({ showMinimap = true }) => {
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const applyNodeChangesAction = useWorkflowStore((s) => s.applyNodeChanges);
  const applyEdgeChangesAction = useWorkflowStore((s) => s.applyEdgeChanges);
  const addEdgeFromConnection = useWorkflowStore((s) => s.addEdgeFromConnection);
  const selectNode = useWorkflowStore((s) => s.selectNode);
  const deleteNode = useWorkflowStore((s) => s.deleteNode);
  const deleteEdge = useWorkflowStore((s) => s.deleteEdge);

  const { onDragOver, onDrop } = useDragDrop();

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => applyNodeChangesAction(changes),
    [applyNodeChangesAction]
  );
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => applyEdgeChangesAction(changes),
    [applyEdgeChangesAction]
  );
  const onConnect = useCallback(
    (connection: Connection) => addEdgeFromConnection(connection),
    [addEdgeFromConnection]
  );
  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: { id: string }) => selectNode(node.id),
    [selectNode]
  );
  const onPaneClick = useCallback(() => selectNode(null), [selectNode]);

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        const selectedNode = nodes.find((n) => n.selected);
        const selectedEdge = edges.find((e) => e.selected);
        if (selectedNode) deleteNode(selectedNode.id);
        if (selectedEdge) deleteEdge(selectedEdge.id);
      }
    },
    [nodes, edges, deleteNode, deleteEdge]
  );

  return (
    <div
      className="flex-1 relative outline-none"
      onDragOver={onDragOver}
      onDrop={onDrop}
      onKeyDown={onKeyDown}
      tabIndex={0}
      style={{
        background: 'var(--color-canvas)',
        // Required for React Flow touch events to work on mobile
        touchAction: 'none',
      }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        selectionMode={SelectionMode.Partial}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        deleteKeyCode={null}
        proOptions={{ hideAttribution: true }}
        panOnDrag
        panOnScroll={false}
        zoomOnPinch
        zoomOnScroll
        defaultEdgeOptions={{
          style: { stroke: '#3a3a3a', strokeWidth: 2 },
          animated: false,
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={28}
          size={1}
          color="#1a1f35"
        />
        <Controls />
        {showMinimap && (
          <MiniMap
            nodeColor={(node) => {
              const map: Record<string, string> = {
                START: '#1de9b6',
                TASK: '#60a5fa',
                APPROVAL: '#a78bfa',
                AUTOMATED_STEP: '#fb923c',
                END: '#f87171',
              };
              return map[node.type ?? ''] ?? '#333333';
            }}
            maskColor="rgba(10,10,10,0.6)"
          />
        )}
      </ReactFlow>

      {nodes.length === 0 && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
          style={{ color: 'var(--color-text-dim)' }}
        >
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" style={{ opacity: 0.15 }}>
            <circle cx="24" cy="24" r="23" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M16 24h16M24 16v16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <p
            className="mt-4 text-[12px]"
            style={{ fontFamily: 'var(--font-mono)', opacity: 0.4 }}
          >
            drag nodes from the library to begin
          </p>
        </div>
      )}
    </div>
  );
};

export default WorkflowCanvas;
