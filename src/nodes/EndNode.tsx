import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { OctagonMinus, CheckCircle2, XCircle } from 'lucide-react';
import type { EndNodeData } from '../types';

// Outcome config only drives the status icon + text color.
// The node rail always uses --color-node-end for identity consistency.
const outcomeConfig: Record<
  EndNodeData['outcome'],
  { statusColor: string; Icon: React.FC<{ size: number; color: string }> }
> = {
  success:   { statusColor: '#1de9b6', Icon: ({ size, color }) => <CheckCircle2 size={size} color={color} /> },
  failure:   { statusColor: '#f87171', Icon: ({ size, color }) => <XCircle size={size} color={color} /> },
  cancelled: { statusColor: '#4d5b7c', Icon: ({ size, color }) => <OctagonMinus size={size} color={color} /> },
};

const EndNode: React.FC<NodeProps<EndNodeData>> = ({ data }) => {
  const cfg = outcomeConfig[data.outcome];
  const railColor = 'var(--color-node-end)'; // always #f87171 — node identity

  return (
    <div
      className="relative rounded-lg overflow-hidden min-w-[172px]"
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
      }}
    >
      {/* Rail always red — identity color */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[3px]"
        style={{ background: railColor }}
      />

      <Handle
        type="target"
        position={Position.Top}
        style={{ background: railColor, borderColor: 'var(--color-canvas)' }}
      />

      <div className="pl-4 pr-3 pt-2.5 pb-2.5">
        <div className="flex items-center gap-2 mb-1.5">
          <div
            className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(248,113,113,0.12)' }}
          >
            <OctagonMinus size={11} style={{ color: railColor }} />
          </div>
          <span
            className="text-[10px] font-medium uppercase tracking-widest"
            style={{ color: railColor, fontFamily: 'var(--font-mono)' }}
          >
            Terminal
          </span>
        </div>

        <div
          className="text-sm font-semibold leading-tight truncate"
          style={{ color: 'var(--color-text)', fontFamily: 'var(--font-display)' }}
        >
          {data.label}
        </div>

        {/* Outcome status row — uses outcome color for icon + text only */}
        <div className="flex items-center gap-1.5 mt-1">
          <cfg.Icon size={10} color={cfg.statusColor} />
          <span
            className="text-[10px] capitalize"
            style={{ color: cfg.statusColor, fontFamily: 'var(--font-mono)' }}
          >
            {data.outcome}
          </span>
          {data.notifyOnComplete && (
            <span
              className="text-[10px]"
              style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-mono)' }}
            >
              · notify
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default EndNode;
