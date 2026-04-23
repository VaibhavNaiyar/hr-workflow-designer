import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { Zap, RotateCcw } from 'lucide-react';
import type { AutomatedStepNodeData } from '../types';

const AutomatedStepNode: React.FC<NodeProps<AutomatedStepNodeData>> = ({ data }) => {
  const paramCount = Object.keys(data.paramValues).length;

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
        style={{ background: 'var(--color-node-auto)' }}
      />

      <Handle
        type="target"
        position={Position.Top}
        style={{ background: 'var(--color-node-auto)', borderColor: 'var(--color-canvas)' }}
      />

      <div className="pl-4 pr-3 pt-2.5 pb-2.5">
        <div className="flex items-center gap-2 mb-1.5">
          <div
            className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(251,146,60,0.12)' }}
          >
            <Zap size={11} style={{ color: 'var(--color-node-auto)' }} />
          </div>
          <span
            className="text-[10px] font-medium uppercase tracking-widest"
            style={{ color: 'var(--color-node-auto)', fontFamily: 'var(--font-mono)' }}
          >
            Automated
          </span>
          {data.retryOnFailure && (
            <RotateCcw size={9} className="ml-auto" style={{ color: 'var(--color-text-dim)' }} />
          )}
        </div>

        <div
          className="text-sm font-semibold leading-tight truncate"
          style={{ color: 'var(--color-text)', fontFamily: 'var(--font-display)' }}
        >
          {data.label}
        </div>

        <div className="mt-1">
          {data.actionLabel ? (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded"
              style={{
                color: 'var(--color-node-auto)',
                background: 'rgba(251,146,60,0.1)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {data.actionLabel}
            </span>
          ) : (
            <span
              className="text-[10px] italic"
              style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-mono)' }}
            >
              no action selected
            </span>
          )}
          {paramCount > 0 && (
            <span
              className="text-[10px] ml-1.5"
              style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-mono)' }}
            >
              {paramCount}p
            </span>
          )}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: 'var(--color-node-auto)', borderColor: 'var(--color-canvas)' }}
      />
    </div>
  );
};

export default AutomatedStepNode;
