import React, { useCallback } from 'react';
import { Trash2, Settings2 } from 'lucide-react';
import { useWorkflowStore } from '../store/useWorkflowStore';
import { NodeFormRegistry } from './forms/NodeFormRegistry';
import type { AnyNodeData, WorkflowNode } from '../types';

const NODE_TYPE_LABELS: Record<string, string> = {
  START: 'Trigger',
  TASK: 'Task',
  APPROVAL: 'Approval Gate',
  AUTOMATED_STEP: 'Automated Step',
  END: 'Terminal',
};

const NODE_TYPE_COLORS: Record<string, string> = {
  START: 'var(--color-node-start)',
  TASK: 'var(--color-node-task)',
  APPROVAL: 'var(--color-node-approval)',
  AUTOMATED_STEP: 'var(--color-node-auto)',
  END: 'var(--color-node-end)',
};

const NodeConfigPanel: React.FC = () => {
  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId);
  const nodes = useWorkflowStore((s) => s.nodes);
  const updateNode = useWorkflowStore((s) => s.updateNode);
  const deleteNode = useWorkflowStore((s) => s.deleteNode);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) as WorkflowNode | undefined;

  const handleChange = useCallback(
    (patch: Partial<AnyNodeData>) => {
      if (selectedNodeId) updateNode(selectedNodeId, patch);
    },
    [selectedNodeId, updateNode]
  );

  if (!selectedNode) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full text-center px-5 gap-3"
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
        >
          <Settings2 size={18} style={{ color: 'var(--color-text-dim)' }} />
        </div>
        <div>
          <p
            className="text-xs font-medium"
            style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)' }}
          >
            No node selected
          </p>
          <p
            className="text-[11px] mt-1 leading-relaxed"
            style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-body)' }}
          >
            Click a node on the canvas to configure its properties
          </p>
        </div>
      </div>
    );
  }

  const FormComponent = NodeFormRegistry[selectedNode.data.type];
  const typeLabel = NODE_TYPE_LABELS[selectedNode.data.type] ?? selectedNode.data.type;
  const typeColor = NODE_TYPE_COLORS[selectedNode.data.type] ?? 'var(--color-text-muted)';

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div
        className="px-4 py-3 shrink-0 flex items-center justify-between"
        style={{ borderBottom: '1px solid var(--color-border)' }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: typeColor }}
          />
          <div className="min-w-0">
            <p
              className="text-[10px] font-medium uppercase tracking-widest"
              style={{ color: typeColor, fontFamily: 'var(--font-mono)' }}
            >
              {typeLabel}
            </p>
            <p
              className="text-[11px] truncate"
              style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-mono)' }}
            >
              {selectedNode.id}
            </p>
          </div>
        </div>

        <button
          onClick={() => deleteNode(selectedNode.id)}
          type="button"
          className="w-7 h-7 flex items-center justify-center rounded transition-colors shrink-0"
          style={{ color: 'var(--color-text-dim)' }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = '#f87171';
            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(248,113,113,0.1)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-text-dim)';
            (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
          }}
          aria-label="Delete node"
        >
          <Trash2 size={13} />
        </button>
      </div>

      {/* Form */}
      <div className="flex-1 overflow-y-auto p-4">
        <FormComponent
          nodeId={selectedNode.id}
          data={selectedNode.data}
          onChange={handleChange}
        />
      </div>
    </div>
  );
};

export default NodeConfigPanel;
