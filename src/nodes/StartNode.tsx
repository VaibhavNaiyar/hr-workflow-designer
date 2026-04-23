import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { Play } from 'lucide-react';
import type { StartNodeData } from '../types';

const StartNode: React.FC<NodeProps<StartNodeData>> = ({ data }) => {
  return (
    <div
      className="relative rounded-lg overflow-hidden min-w-[172px]"
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        boxShadow: '0 0 0 1px rgba(29,233,182,0.08), 0 1px 4px rgba(0,0,0,0.08)',
      }}
    >
      {/* Left type rail */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[3px]"
        style={{ background: 'var(--color-node-start)' }}
      />

      <div className="pl-4 pr-3 pt-2.5 pb-2.5">
        <div className="flex items-center gap-2 mb-1.5">
          <div
            className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(29,233,182,0.12)' }}
          >
            <Play size={10} style={{ color: 'var(--color-node-start)' }} fill="currentColor" />
          </div>
          <span
            className="text-[10px] font-medium uppercase tracking-widest"
            style={{ color: 'var(--color-node-start)', fontFamily: 'var(--font-mono)' }}
          >
            Trigger
          </span>
        </div>

        <div
          className="text-sm font-semibold leading-tight truncate"
          style={{ color: 'var(--color-text)', fontFamily: 'var(--font-display)' }}
        >
          {data.label}
        </div>
        <div
          className="text-[11px] mt-0.5 truncate"
          style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
        >
          {data.triggerEvent}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: 'var(--color-node-start)',
          borderColor: 'var(--color-canvas)',
        }}
      />
    </div>
  );
};

export default StartNode;
