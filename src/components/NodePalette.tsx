import React from 'react';
import { Play, ClipboardList, GitBranch, Zap, OctagonMinus, Plus } from 'lucide-react';
import { NodeType } from '../types';
import { useDragDrop } from '../hooks/useDragDrop';
import { useWorkflowStore } from '../store/useWorkflowStore';
import type { LucideProps } from 'lucide-react';

interface PaletteItem {
  type: NodeType;
  label: string;
  description: string;
  Icon: React.FC<LucideProps>;
  color: string;
  bg: string;
}

const PALETTE_ITEMS: PaletteItem[] = [
  {
    type: NodeType.START,
    label: 'Trigger',
    description: 'Workflow entry point',
    Icon: Play,
    color: 'var(--color-node-start)',
    bg: 'rgba(29,233,182,0.08)',
  },
  {
    type: NodeType.TASK,
    label: 'Task',
    description: 'Assignable work item',
    Icon: ClipboardList,
    color: 'var(--color-node-task)',
    bg: 'rgba(96,165,250,0.08)',
  },
  {
    type: NodeType.APPROVAL,
    label: 'Approval',
    description: 'Multi-approver gate',
    Icon: GitBranch,
    color: 'var(--color-node-approval)',
    bg: 'rgba(167,139,250,0.08)',
  },
  {
    type: NodeType.AUTOMATED_STEP,
    label: 'Automation',
    description: 'System action',
    Icon: Zap,
    color: 'var(--color-node-auto)',
    bg: 'rgba(251,146,60,0.08)',
  },
  {
    type: NodeType.END,
    label: 'Terminal',
    description: 'Workflow exit state',
    Icon: OctagonMinus,
    color: 'var(--color-node-end)',
    bg: 'rgba(248,113,113,0.08)',
  },
];

let tapOffset = 0;

interface NodePaletteProps {
  isMobile?: boolean;
  onNodeAdded?: () => void; // called after tap-to-add so canvas tab can be shown
}

const NodePalette: React.FC<NodePaletteProps> = ({ isMobile = false, onNodeAdded }) => {
  const { onDragStart } = useDragDrop();
  const addNode = useWorkflowStore((s) => s.addNode);

  const handleTapAdd = (type: NodeType) => {
    // Stagger positions so nodes don't stack on top of each other
    const x = 80 + (tapOffset % 3) * 60;
    const y = 80 + Math.floor(tapOffset / 3) * 80;
    tapOffset = (tapOffset + 1) % 9;
    addNode(type, { x, y });
    onNodeAdded?.();
  };

  return (
    <aside
      className="flex flex-col overflow-y-auto"
      style={{
        width: isMobile ? '100%' : '210px',
        flex: isMobile ? '1' : undefined,
        background: 'var(--color-panel)',
        borderRight: isMobile ? 'none' : '1px solid var(--color-border)',
      }}
    >
      {/* Header */}
      <div
        className="px-4 pt-4 pb-3"
        style={{ borderBottom: '1px solid var(--color-border-subtle)' }}
      >
        <p
          className="text-[10px] font-medium uppercase tracking-widest"
          style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
        >
          Node Library
        </p>
        <p
          className="text-[11px] mt-0.5"
          style={{ color: 'var(--color-text-dim)' }}
        >
          {isMobile ? 'Tap + to add a node to the canvas' : 'Drag onto canvas'}
        </p>
      </div>

      {/* Items */}
      <div className={`flex flex-col gap-1 p-2 flex-1 ${isMobile ? 'max-w-lg mx-auto w-full' : ''}`}>
        {PALETTE_ITEMS.map((item) => (
          <div
            key={item.type}
            draggable={!isMobile}
            onDragStart={!isMobile ? (e) => onDragStart(e, item.type) : undefined}
            className="flex items-center gap-3 px-3 py-3 rounded-md select-none transition-all group"
            style={{
              border: '1px solid transparent',
              cursor: isMobile ? 'default' : 'grab',
            }}
            onMouseEnter={!isMobile ? (e) => {
              const el = e.currentTarget as HTMLDivElement;
              el.style.background = item.bg;
              el.style.borderColor = `${item.color}30`;
            } : undefined}
            onMouseLeave={!isMobile ? (e) => {
              const el = e.currentTarget as HTMLDivElement;
              el.style.background = 'transparent';
              el.style.borderColor = 'transparent';
            } : undefined}
          >
            {/* Icon box */}
            <div
              className="w-8 h-8 rounded flex items-center justify-center shrink-0"
              style={{ background: item.bg, border: `1px solid ${item.color}30` }}
            >
              <item.Icon size={14} color={item.color} />
            </div>

            <div className="flex flex-col min-w-0 flex-1">
              <span
                className="text-[13px] font-semibold leading-tight"
                style={{ color: 'var(--color-text)', fontFamily: 'var(--font-display)' }}
              >
                {item.label}
              </span>
              <span
                className="text-[11px] leading-tight mt-0.5"
                style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)' }}
              >
                {item.description}
              </span>
            </div>

            {/* Mobile: tap-to-add button / Desktop: drag dots */}
            {isMobile ? (
              <button
                type="button"
                onClick={() => handleTapAdd(item.type)}
                className="w-8 h-8 flex items-center justify-center rounded-full shrink-0 transition-colors active:scale-90"
                style={{
                  background: item.bg,
                  border: `1px solid ${item.color}40`,
                  color: item.color,
                }}
              >
                <Plus size={16} />
              </button>
            ) : (
              <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex flex-col gap-[3px]">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex gap-[3px]">
                      <div className="w-[3px] h-[3px] rounded-full" style={{ background: item.color, opacity: 0.4 }} />
                      <div className="w-[3px] h-[3px] rounded-full" style={{ background: item.color, opacity: 0.4 }} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

    </aside>
  );
};

export default NodePalette;
