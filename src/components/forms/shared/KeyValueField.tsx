import React, { useCallback } from 'react';
import { Plus, X } from 'lucide-react';

interface KeyValueFieldProps {
  label: string;
  pairs: Record<string, string>;
  onChange: (updated: Record<string, string>) => void;
}

const sharedInput: React.CSSProperties = {
  background: 'var(--color-surface-raised)',
  border: '1px solid var(--color-border)',
  color: 'var(--color-text)',
  fontFamily: 'var(--font-mono)',
  fontSize: '11px',
  borderRadius: '6px',
  padding: '6px 8px',
  width: '100%',
  outline: 'none',
};

const KeyValueField: React.FC<KeyValueFieldProps> = ({ label, pairs, onChange }) => {
  const entries = Object.entries(pairs);

  const updatePair = useCallback(
    (index: number, field: 'key' | 'value', newVal: string) => {
      const updated = [...entries];
      updated[index] = field === 'key'
        ? [newVal, updated[index][1] ?? '']
        : [updated[index][0] ?? '', newVal];
      onChange(Object.fromEntries(updated));
    },
    [entries, onChange]
  );

  const addPair = useCallback(() => {
    onChange({ ...pairs, [`key${entries.length}`]: '' });
  }, [pairs, entries.length, onChange]);

  const removePair = useCallback(
    (index: number) => {
      onChange(Object.fromEntries(entries.filter((_, i) => i !== index)));
    },
    [entries, onChange]
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label
          className="text-[10px] font-medium uppercase tracking-widest"
          style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
        >
          {label}
        </label>
        <button
          onClick={addPair}
          type="button"
          className="flex items-center gap-1 text-[10px] transition-colors"
          style={{ color: 'var(--color-text-dim)' }}
          onMouseEnter={(e) => (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-accent)'}
          onMouseLeave={(e) => (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-text-dim)'}
        >
          <Plus size={10} />
          add
        </button>
      </div>

      {entries.length === 0 && (
        <p
          className="text-[11px] py-1"
          style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-mono)' }}
        >
          no pairs — click add
        </p>
      )}

      {entries.map(([k, v], i) => (
        <div key={i} className="flex gap-1.5 items-center">
          <input
            style={sharedInput}
            placeholder="key"
            value={k}
            onChange={(e) => updatePair(i, 'key', e.target.value)}
          />
          <input
            style={sharedInput}
            placeholder="value"
            value={v}
            onChange={(e) => updatePair(i, 'value', e.target.value)}
          />
          <button
            onClick={() => removePair(i)}
            type="button"
            className="w-6 h-6 flex items-center justify-center rounded transition-colors shrink-0"
            style={{ color: 'var(--color-text-dim)' }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color = '#f87171';
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(248,113,113,0.1)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-text-dim)';
              (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
            }}
          >
            <X size={11} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default KeyValueField;
