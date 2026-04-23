import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { ClipboardList, AlertCircle } from 'lucide-react';
import type { TaskNodeData } from '../types';

const priorityConfig: Record<TaskNodeData['priority'], { label: string; color: string }> = {
  low:    { label: 'Low',    color: '#4d5b7c' },
  medium: { label: 'Med',   color: '#fb923c' },
  high:   { label: 'High',  color: '#f87171' },
};

const TaskNode: React.FC<NodeProps<TaskNodeData>> = ({ data }) => {
  const priority = priorityConfig[data.priority];
  const missingAssignee = !data.assignee;

  return (
    <div
      className="relative rounded-lg overflow-hidden min-w-[188px] max-w-[220px]"
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
      }}
    >
      <div
        className="absolute left-0 top-0 bottom-0 w-[3px]"
        style={{ background: 'var(--color-node-task)' }}
      />

      <Handle
        type="target"
        position={Position.Top}
        style={{ background: 'var(--color-node-task)', borderColor: 'var(--color-canvas)' }}
      />

      <div className="pl-4 pr-3 pt-2.5 pb-2.5">
        <div className="flex items-center gap-2 mb-1.5">
          <div
            className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(96,165,250,0.12)' }}
          >
            <ClipboardList size={11} style={{ color: 'var(--color-node-task)' }} />
          </div>
          <span
            className="text-[10px] font-medium uppercase tracking-widest"
            style={{ color: 'var(--color-node-task)', fontFamily: 'var(--font-mono)' }}
          >
            Task
          </span>
          <span
            className="ml-auto text-[9px] font-medium px-1.5 py-0.5 rounded"
            style={{
              color: priority.color,
              background: `${priority.color}18`,
              fontFamily: 'var(--font-mono)',
            }}
          >
            {priority.label}
          </span>
        </div>

        <div
          className="text-sm font-semibold leading-tight truncate"
          style={{ color: 'var(--color-text)', fontFamily: 'var(--font-display)' }}
        >
          {data.label}
        </div>

        <div className="flex items-center gap-1 mt-1">
          {missingAssignee ? (
            <div className="flex items-center gap-1">
              <AlertCircle size={10} color="#f87171" />
              <span className="text-[10px]" style={{ color: '#f87171', fontFamily: 'var(--font-mono)' }}>
                No assignee
              </span>
            </div>
          ) : (
            <span
              className="text-[10px] truncate max-w-[140px]"
              style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
            >
              {data.assignee}
            </span>
          )}
          <span
            className="ml-auto text-[10px] shrink-0"
            style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-mono)' }}
          >
            {data.dueInDays}d
          </span>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: 'var(--color-node-task)', borderColor: 'var(--color-canvas)' }}
      />
    </div>
  );
};

export default TaskNode;
