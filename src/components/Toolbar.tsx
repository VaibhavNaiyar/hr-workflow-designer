import React, { useCallback, useRef } from 'react';
import { Upload, Download, Play, ChevronDown, ChevronUp, Loader2, GitBranch, Sun, Moon, Map } from 'lucide-react';
import { useWorkflowStore } from '../store/useWorkflowStore';
import type { SerializedGraph } from '../types';
import type { Theme } from '../hooks/useTheme';

interface ToolbarProps {
  onRunSimulation: () => void;
  onToggleSimPanel: () => void;
  simPanelOpen: boolean;
  simLoading: boolean;
  theme: Theme;
  onToggleTheme: () => void;
  showMinimap: boolean;
  onToggleMinimap: () => void;
  isMobile?: boolean;
}

const iconBtn = (active = false) => ({
  base: 'flex items-center justify-center rounded transition-colors',
  color: active ? 'var(--color-text)' : 'var(--color-text-muted)',
  bg: 'transparent',
});

const Toolbar: React.FC<ToolbarProps> = ({
  onRunSimulation,
  onToggleSimPanel,
  simPanelOpen,
  simLoading,
  theme,
  onToggleTheme,
  showMinimap,
  onToggleMinimap,
  isMobile = false,
}) => {
  const getSerializedGraph = useWorkflowStore((s) => s.getSerializedGraph);
  const restoreGraph = useWorkflowStore((s) => s.restoreGraph);
  const nodes = useWorkflowStore((s) => s.nodes);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = useCallback(() => {
    const graph = getSerializedGraph();
    const blob = new Blob([JSON.stringify(graph, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workflow-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [getSerializedGraph]);

  const handleImport = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const raw = e.target?.result;
          if (typeof raw !== 'string') throw new Error('Invalid file');
          const parsed = JSON.parse(raw) as Partial<SerializedGraph>;
          if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
            throw new Error('Invalid workflow file: missing nodes or edges array.');
          }
          restoreGraph({ nodes: parsed.nodes, edges: parsed.edges });
        } catch (err) {
          alert(`Import failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
        }
      };
      reader.readAsText(file);
      if (fileInputRef.current) fileInputRef.current.value = '';
    },
    [restoreGraph]
  );

  const handleRunSimulation = useCallback(() => {
    if (!simPanelOpen) onToggleSimPanel();
    onRunSimulation();
  }, [simPanelOpen, onToggleSimPanel, onRunSimulation]);

  const hoverHandlers = {
    onMouseEnter: (e: React.MouseEvent<HTMLButtonElement>) => {
      e.currentTarget.style.color = 'var(--color-text)';
      e.currentTarget.style.background = 'var(--color-surface)';
    },
    onMouseLeave: (e: React.MouseEvent<HTMLButtonElement>) => {
      e.currentTarget.style.color = 'var(--color-text-muted)';
      e.currentTarget.style.background = 'transparent';
    },
  };

  return (
    <header
      className="flex items-center shrink-0 relative z-10"
      style={{
        height: isMobile ? '48px' : '44px',
        padding: isMobile ? '0 12px' : '0 16px',
        background: 'var(--color-panel)',
        borderBottom: '1px solid var(--color-border)',
      }}
    >
      {/* Brand */}
      <div className="flex items-center gap-2 mr-auto">
        <div
          className="w-6 h-6 rounded flex items-center justify-center shrink-0"
          style={{ background: 'var(--color-accent-dim)', border: '1px solid var(--color-accent-glow)' }}
        >
          <GitBranch size={13} style={{ color: 'var(--color-accent)' }} />
        </div>
        <span
          className="text-sm font-bold tracking-tight"
          style={{ color: 'var(--color-text)', fontFamily: 'var(--font-display)' }}
        >
          HR Workflow
        </span>
        {!isMobile && (
          <span
            className="text-[10px] hidden sm:block"
            style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
          >
            tredence / designer
          </span>
        )}
      </div>

      {/* Node count — desktop only */}
      {!isMobile && nodes.length > 0 && (
        <div
          className="flex items-center px-2.5 py-1 rounded mr-3"
          style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
        >
          <span
            className="text-[10px]"
            style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
          >
            {nodes.length} node{nodes.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleImport} />

      {/* Actions */}
      <div className="flex items-center gap-1">

        {/* Import / Export — icon-only on mobile */}
        <button
          onClick={() => fileInputRef.current?.click()}
          type="button"
          aria-label="Import workflow"
          className={`${iconBtn().base} ${isMobile ? 'w-8 h-8' : 'gap-1.5 px-3 h-7 text-[11px] font-medium'}`}
          style={{ color: 'var(--color-text-muted)' }}
          {...hoverHandlers}
        >
          <Upload size={14} />
          {!isMobile && 'Import'}
        </button>

        <button
          onClick={handleExport}
          type="button"
          aria-label="Export workflow"
          className={`${iconBtn().base} ${isMobile ? 'w-8 h-8' : 'gap-1.5 px-3 h-7 text-[11px] font-medium'}`}
          style={{ color: 'var(--color-text-muted)' }}
          {...hoverHandlers}
        >
          <Download size={14} />
          {!isMobile && 'Export'}
        </button>

        <div className="w-px h-4 mx-1" style={{ background: 'var(--color-border)' }} />

        {/* Theme toggle */}
        <button
          onClick={onToggleTheme}
          type="button"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className={`${iconBtn().base} w-8 h-8`}
          style={{ color: 'var(--color-text-muted)' }}
          {...hoverHandlers}
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
        </button>

        {/* Minimap toggle */}
        <button
          onClick={onToggleMinimap}
          type="button"
          aria-label={showMinimap ? 'Hide minimap' : 'Show minimap'}
          className={`${iconBtn().base} w-8 h-8`}
          style={{
            color: showMinimap ? 'var(--color-text)' : 'var(--color-text-muted)',
            background: showMinimap ? 'var(--color-surface)' : 'transparent',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--color-text)';
            e.currentTarget.style.background = 'var(--color-surface)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = showMinimap ? 'var(--color-text)' : 'var(--color-text-muted)';
            e.currentTarget.style.background = showMinimap ? 'var(--color-surface)' : 'transparent';
          }}
        >
          <Map size={14} />
        </button>

        {/* Log toggle — desktop only (mobile uses bottom bar) */}
        {!isMobile && (
          <>
            <div className="w-px h-4 mx-1" style={{ background: 'var(--color-border)' }} />
            <button
              onClick={onToggleSimPanel}
              type="button"
              className="flex items-center gap-1.5 px-3 h-7 rounded text-[11px] font-medium transition-colors"
              style={{ color: 'var(--color-text-muted)', background: 'transparent' }}
              {...hoverHandlers}
            >
              {simPanelOpen ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
              Log
            </button>

            <button
              onClick={handleRunSimulation}
              disabled={simLoading}
              type="button"
              className="flex items-center gap-1.5 px-3.5 h-7 rounded text-[11px] font-semibold transition-all ml-1"
              style={{
                background: simLoading ? 'var(--color-accent-dim)' : 'var(--color-accent)',
                color: simLoading ? 'var(--color-accent)' : 'var(--color-canvas)',
                border: `1px solid ${simLoading ? 'var(--color-accent-glow)' : 'transparent'}`,
                fontFamily: 'var(--font-display)',
                cursor: simLoading ? 'not-allowed' : 'pointer',
              }}
            >
              {simLoading ? <Loader2 size={12} className="animate-spin" /> : <Play size={11} fill="currentColor" />}
              {simLoading ? 'Running' : 'Simulate'}
            </button>
          </>
        )}
      </div>
    </header>
  );
};

export default Toolbar;
