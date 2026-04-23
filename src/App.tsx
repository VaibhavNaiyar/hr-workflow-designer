import React, { useState, useCallback } from 'react';
import { ReactFlowProvider } from 'reactflow';

import Toolbar from './components/Toolbar';
import NodePalette from './components/NodePalette';
import WorkflowCanvas from './components/WorkflowCanvas';
import NodeConfigPanel from './components/NodeConfigPanel';
import SimulationPanel from './components/SimulationPanel';
import BottomTabBar from './components/BottomTabBar';
import type { MobileTab } from './components/BottomTabBar';

import { useSimulation } from './hooks/useSimulation';
import { useWorkflowStore } from './store/useWorkflowStore';
import { useTheme } from './hooks/useTheme';
import { useMobileLayout } from './hooks/useMobileLayout';

const App: React.FC = () => {
  const [simPanelOpen, setSimPanelOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('canvas');
  const [showMinimap, setShowMinimap] = useState(true);

  const { result, loading, error, runSimulation, clearResult } = useSimulation();
  const getSerializedGraph = useWorkflowStore((s) => s.getSerializedGraph);
  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId);
  const { theme, toggle: toggleTheme } = useTheme();
  const { isMobile } = useMobileLayout();

  const handleRunSimulation = useCallback(async () => {
    if (isMobile) setMobileTab('canvas');
    setSimPanelOpen(true);
    const graph = getSerializedGraph();
    await runSimulation(graph);
  }, [getSerializedGraph, runSimulation, isMobile]);

  const handleToggleSimPanel = useCallback(() => setSimPanelOpen((p) => !p), []);

  const handleCloseSimPanel = useCallback(() => {
    setSimPanelOpen(false);
    clearResult();
  }, [clearResult]);

  const handleNodeAdded = useCallback(() => {
    setMobileTab('canvas');
  }, []);

  const handleToggleMinimap = useCallback(() => setShowMinimap((p) => !p), []);

  // ── Mobile layout ────────────────────────────────────────────────
  if (isMobile) {
    return (
      <ReactFlowProvider>
        <div
          className="flex flex-col h-screen w-screen overflow-hidden"
          style={{ background: 'var(--color-canvas)' }}
        >
          <Toolbar
            onRunSimulation={handleRunSimulation}
            onToggleSimPanel={handleToggleSimPanel}
            simPanelOpen={simPanelOpen}
            simLoading={loading}
            theme={theme}
            onToggleTheme={toggleTheme}
            showMinimap={showMinimap}
            onToggleMinimap={handleToggleMinimap}
            isMobile
          />

          {/* Active panel */}
          <div className="flex-1 overflow-hidden flex flex-col">
            {/* Library tab */}
            {mobileTab === 'library' && (
              <NodePalette isMobile onNodeAdded={handleNodeAdded} />
            )}

            {/* Canvas tab (always mounted so RF state is preserved, just hidden) */}
            <div
              className="flex-1 flex flex-col overflow-hidden"
              style={{ display: mobileTab === 'canvas' ? 'flex' : 'none' }}
            >
              <WorkflowCanvas showMinimap={showMinimap} />
              {simPanelOpen && (
                <SimulationPanel
                  result={result}
                  loading={loading}
                  error={error}
                  onClose={handleCloseSimPanel}
                />
              )}
            </div>

            {/* Properties tab */}
            {mobileTab === 'properties' && (
              <div
                className="flex-1 overflow-hidden flex flex-col"
                style={{ background: 'var(--color-panel)' }}
              >
                <div
                  className="px-4 py-3 shrink-0"
                  style={{ borderBottom: '1px solid var(--color-border)' }}
                >
                  <p
                    className="text-[10px] font-medium uppercase tracking-widest"
                    style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
                  >
                    Properties
                  </p>
                </div>
                <div className="flex-1 overflow-hidden">
                  <NodeConfigPanel />
                </div>
              </div>
            )}
          </div>

          <BottomTabBar
            activeTab={mobileTab}
            onTabChange={(tab) => {
              setMobileTab(tab);
              if (tab !== 'canvas') setSimPanelOpen(false);
            }}
            onRunSimulation={handleRunSimulation}
            simLoading={loading}
            hasSelectedNode={!!selectedNodeId}
          />
        </div>
      </ReactFlowProvider>
    );
  }

  // ── Desktop layout ───────────────────────────────────────────────
  return (
    <ReactFlowProvider>
      <div
        className="flex flex-col h-screen w-screen overflow-hidden"
        style={{ background: 'var(--color-canvas)' }}
      >
        <Toolbar
          onRunSimulation={handleRunSimulation}
          onToggleSimPanel={handleToggleSimPanel}
          simPanelOpen={simPanelOpen}
          simLoading={loading}
          theme={theme}
          onToggleTheme={toggleTheme}
          showMinimap={showMinimap}
          onToggleMinimap={handleToggleMinimap}
        />

        <div className="flex flex-1 overflow-hidden">
          <NodePalette />

          <div className="flex flex-col flex-1 overflow-hidden">
            <WorkflowCanvas showMinimap={showMinimap} />
            {simPanelOpen && (
              <SimulationPanel
                result={result}
                loading={loading}
                error={error}
                onClose={handleCloseSimPanel}
              />
            )}
          </div>

          <aside
            className="w-[272px] shrink-0 flex flex-col overflow-hidden"
            style={{
              background: 'var(--color-panel)',
              borderLeft: '1px solid var(--color-border)',
            }}
          >
            <div
              className="px-4 py-3 shrink-0"
              style={{ borderBottom: '1px solid var(--color-border)' }}
            >
              <p
                className="text-[10px] font-medium uppercase tracking-widest"
                style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
              >
                Properties
              </p>
            </div>
            <div className="flex-1 overflow-hidden">
              <NodeConfigPanel />
            </div>
          </aside>
        </div>
      </div>
    </ReactFlowProvider>
  );
};

export default App;
