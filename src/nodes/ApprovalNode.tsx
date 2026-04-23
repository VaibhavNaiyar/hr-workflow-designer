import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { GitBranch, Users } from 'lucide-react';
import type { ApprovalNodeData } from '../types';

const ApprovalNode: React.FC<NodeProps<ApprovalNodeData>> = ({ data }) => {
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
        style={{ background: 'var(--color-node-approval)' }}
      />

      <Handle
        type="target"
        position={Position.Top}
        style={{ background: 'var(--color-node-approval)', borderColor: 'var(--color-canvas)' }}
      />

      <div className="pl-4 pr-3 pt-2.5 pb-2.5">
        <div className="flex items-center gap-2 mb-1.5">
          <div
            className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(167,139,250,0.12)' }}
          >
            <GitBranch size={11} style={{ color: 'var(--color-node-approval)' }} />
          </div>
          <span
            className="text-[10px] font-medium uppercase tracking-widest"
            style={{ color: 'var(--color-node-approval)', fontFamily: 'var(--font-mono)' }}
          >
            Approval
          </span>
        </div>

        <div
          className="text-sm font-semibold leading-tight truncate"
          style={{ color: 'var(--color-text)', fontFamily: 'var(--font-display)' }}
        >
          {data.label}
        </div>

        <div className="flex items-center gap-1.5 mt-1">
          <Users size={10} style={{ color: 'var(--color-text-muted)' }} />
          <span
            className="text-[10px]"
            style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
          >
            {data.approvers.length > 0
              ? `${data.approvers.length} approver${data.approvers.length !== 1 ? 's' : ''}`
              : 'No approvers'}
          </span>
          <span
            className="ml-auto text-[10px]"
            style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-mono)' }}
          >
            ×{data.approvalThreshold}
          </span>
        </div>
      </div>

      {/* Dual output handles: approved (left) / rejected (right) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="approved"
        style={{ left: '30%', background: '#1de9b6', borderColor: 'var(--color-canvas)' }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="rejected"
        style={{ left: '70%', background: '#f87171', borderColor: 'var(--color-canvas)' }}
      />
    </div>
  );
};

export default ApprovalNode;
