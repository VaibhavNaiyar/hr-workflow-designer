import React from 'react';
import { X, CheckCircle2, XCircle, Clock, Loader2, Play, ClipboardList, GitBranch, Zap, OctagonMinus, AlertTriangle } from 'lucide-react';
import type { SimulationResult, SimulationStep } from '../types';
import { NodeType } from '../types';
import type { LucideProps } from 'lucide-react';

interface SimulationPanelProps {
  result: SimulationResult | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
}

const NODE_ICONS: Record<NodeType, React.FC<LucideProps>> = {
  [NodeType.START]: Play,
  [NodeType.TASK]: ClipboardList,
  [NodeType.APPROVAL]: GitBranch,
  [NodeType.AUTOMATED_STEP]: Zap,
  [NodeType.END]: OctagonMinus,
};

const NODE_COLORS: Record<NodeType, string> = {
  [NodeType.START]: 'var(--color-node-start)',
  [NodeType.TASK]: 'var(--color-node-task)',
  [NodeType.APPROVAL]: 'var(--color-node-approval)',
  [NodeType.AUTOMATED_STEP]: 'var(--color-node-auto)',
  [NodeType.END]: 'var(--color-node-end)',
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  pending:  <Clock size={11} color="#4d5b7c" />,
  running:  <Loader2 size={11} color="#60a5fa" className="animate-spin" />,
  complete: <CheckCircle2 size={11} color="#1de9b6" />,
  error:    <XCircle size={11} color="#f87171" />,
};

const StepRow: React.FC<{ step: SimulationStep; index: number }> = ({ step, index }) => {
  const NodeIcon = NODE_ICONS[step.nodeType];
  const nodeColor = NODE_COLORS[step.nodeType];

  return (
    <div
      className="flex gap-3 items-start py-3"
      style={{ borderBottom: '1px solid var(--color-border-subtle)' }}
    >
      {/* Step number + node icon */}
      <div className="flex flex-col items-center gap-1.5 shrink-0 pt-0.5">
        <span
          className="text-[9px] font-medium w-5 text-center"
          style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-mono)' }}
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        <div
          className="w-6 h-6 rounded flex items-center justify-center"
          style={{ background: `${nodeColor}18`, border: `1px solid ${nodeColor}30` }}
        >
          <NodeIcon size={11} color={nodeColor} />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="text-[12px] font-semibold"
            style={{ color: 'var(--color-text)', fontFamily: 'var(--font-display)' }}
          >
            {step.label}
          </span>
          <div className="flex items-center gap-1">
            {STATUS_ICONS[step.status]}
          </div>
        </div>
        <p
          className="text-[11px] mt-1 leading-relaxed"
          style={{ color: 'var(--color-text-muted)' }}
        >
          {step.message}
        </p>
        <span
          className="text-[10px] mt-0.5 block"
          style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-mono)' }}
        >
          {step.nodeId}
        </span>
      </div>
    </div>
  );
};

const SimulationPanel: React.FC<SimulationPanelProps> = ({ result, loading, error, onClose }) => {
  return (
    <div
      className="flex flex-col shrink-0"
      style={{
        height: '300px',
        borderTop: '1px solid var(--color-border)',
        background: 'var(--color-panel)',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-2.5 shrink-0"
        style={{ borderBottom: '1px solid var(--color-border)' }}
      >
        <div className="flex items-center gap-3">
          <span
            className="text-[11px] font-semibold uppercase tracking-widest"
            style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
          >
            Execution Log
          </span>
          {loading && (
            <span
              className="flex items-center gap-1.5 text-[11px]"
              style={{ color: '#60a5fa', fontFamily: 'var(--font-mono)' }}
            >
              <Loader2 size={10} className="animate-spin" />
              running
            </span>
          )}
          {result && (
            <div
              className="flex items-center gap-1.5 px-2 py-0.5 rounded"
              style={{
                background: result.isValid ? 'rgba(29,233,182,0.08)' : 'rgba(248,113,113,0.08)',
                border: `1px solid ${result.isValid ? 'rgba(29,233,182,0.2)' : 'rgba(248,113,113,0.2)'}`,
              }}
            >
              {result.isValid
                ? <CheckCircle2 size={10} color="var(--color-node-start)" />
                : <XCircle size={10} color="var(--color-node-end)" />
              }
              <span
                className="text-[10px] font-medium"
                style={{
                  color: result.isValid ? 'var(--color-node-start)' : 'var(--color-node-end)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {result.isValid ? `${result.steps.length} steps · valid` : `${result.errors.length} error${result.errors.length !== 1 ? 's' : ''}`}
              </span>
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          type="button"
          className="w-6 h-6 flex items-center justify-center rounded transition-colors"
          style={{ color: 'var(--color-text-dim)' }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-text)';
            (e.currentTarget as HTMLButtonElement).style.background = 'var(--color-surface)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-text-dim)';
            (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
          }}
        >
          <X size={13} />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4">
        {loading && (
          <div className="flex items-center justify-center h-full gap-3">
            <div
              className="w-6 h-6 rounded-full border-2 animate-spin"
              style={{ borderColor: 'var(--color-border)', borderTopColor: '#c9a86c' }}
            />
            <span
              className="text-[12px]"
              style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
            >
              traversing graph…
            </span>
          </div>
        )}

        {error && !loading && (
          <div
            className="mt-4 flex items-start gap-2.5 p-3 rounded-lg"
            style={{ background: 'rgba(248,113,113,0.07)', border: '1px solid rgba(248,113,113,0.15)' }}
          >
            <AlertTriangle size={14} color="#f87171" className="shrink-0 mt-0.5" />
            <div>
              <p className="text-[12px] font-semibold" style={{ color: '#f87171', fontFamily: 'var(--font-display)' }}>
                Simulation Error
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{error}</p>
            </div>
          </div>
        )}

        {result && !loading && (
          <div className="py-1">
            {result.errors.length > 0 && (
              <div
                className="my-3 p-3 rounded-lg"
                style={{ background: 'rgba(248,113,113,0.07)', border: '1px solid rgba(248,113,113,0.15)' }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle size={12} color="#f87171" />
                  <span className="text-[11px] font-semibold" style={{ color: '#f87171', fontFamily: 'var(--font-display)' }}>
                    Validation Errors
                  </span>
                </div>
                <ul className="space-y-1">
                  {result.errors.map((err, i) => (
                    <li
                      key={i}
                      className="text-[11px] pl-3"
                      style={{
                        color: 'var(--color-text-muted)',
                        borderLeft: '2px solid rgba(248,113,113,0.3)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {err}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.steps.map((step, i) => (
              <StepRow key={step.nodeId} step={step} index={i} />
            ))}

            {result.steps.length === 0 && result.errors.length === 0 && (
              <p
                className="text-[12px] text-center py-6"
                style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-mono)' }}
              >
                no steps to display
              </p>
            )}
          </div>
        )}

        {!result && !loading && !error && (
          <div className="flex items-center justify-center h-full">
            <p
              className="text-[12px]"
              style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-mono)' }}
            >
              press simulate to execute the workflow
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimulationPanel;
