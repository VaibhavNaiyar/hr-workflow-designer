import React from 'react';
import { Library, LayoutDashboard, Settings2, Play, Loader2 } from 'lucide-react';

export type MobileTab = 'library' | 'canvas' | 'properties';

interface BottomTabBarProps {
  activeTab: MobileTab;
  onTabChange: (tab: MobileTab) => void;
  onRunSimulation: () => void;
  simLoading: boolean;
  hasSelectedNode: boolean;
}

interface TabItem {
  id: MobileTab;
  label: string;
  Icon: React.FC<{ size: number; color: string }>;
}

const TABS: TabItem[] = [
  { id: 'library',    label: 'Library',    Icon: ({ size, color }) => <Library size={size} color={color} /> },
  { id: 'canvas',     label: 'Canvas',     Icon: ({ size, color }) => <LayoutDashboard size={size} color={color} /> },
  { id: 'properties', label: 'Properties', Icon: ({ size, color }) => <Settings2 size={size} color={color} /> },
];

const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onTabChange,
  onRunSimulation,
  simLoading,
  hasSelectedNode,
}) => {
  return (
    <nav
      className="shrink-0 flex items-stretch"
      style={{
        background: 'var(--color-panel)',
        borderTop: '1px solid var(--color-border)',
        height: '56px',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        const showDot = tab.id === 'properties' && hasSelectedNode && !isActive;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className="flex-1 flex flex-col items-center justify-center gap-1 relative transition-colors"
            style={{ background: 'transparent' }}
          >
            <tab.Icon
              size={20}
              color={isActive ? 'var(--color-accent)' : 'var(--color-text-muted)'}
            />
            <span
              className="text-[10px] font-medium"
              style={{
                color: isActive ? 'var(--color-accent)' : 'var(--color-text-muted)',
                fontFamily: 'var(--font-body)',
              }}
            >
              {tab.label}
            </span>
            {/* Active indicator */}
            {isActive && (
              <div
                className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full"
                style={{ background: 'var(--color-accent)' }}
              />
            )}
            {/* Dot when a node is selected but panel not active */}
            {showDot && (
              <div
                className="absolute top-2 right-1/4 w-1.5 h-1.5 rounded-full"
                style={{ background: 'var(--color-node-task)' }}
              />
            )}
          </button>
        );
      })}

      {/* Simulate button */}
      <button
        type="button"
        onClick={onRunSimulation}
        disabled={simLoading}
        className="flex-1 flex flex-col items-center justify-center gap-1 transition-colors"
        style={{ background: 'transparent', cursor: simLoading ? 'not-allowed' : 'pointer' }}
      >
        {simLoading
          ? <Loader2 size={20} color="var(--color-accent)" className="animate-spin" />
          : <Play size={20} color="var(--color-accent)" fill="var(--color-accent)" />
        }
        <span
          className="text-[10px] font-medium"
          style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-body)' }}
        >
          {simLoading ? 'Running' : 'Simulate'}
        </span>
      </button>
    </nav>
  );
};

export default BottomTabBar;
