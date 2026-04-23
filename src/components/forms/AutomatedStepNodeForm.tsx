import React, { useCallback, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import type { NodeFormProps } from './types';
import type { AutomatedStepNodeData } from '../../types';
import FormField, { inputCls, inputStyle, textareaCls } from './shared/FormField';
import { useAutomations } from '../../hooks/useAutomations';

const AutomatedStepNodeForm: React.FC<NodeFormProps> = ({ data, onChange }) => {
  const d = data as AutomatedStepNodeData;
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const { automations, loading, error } = useAutomations();

  const debounced = useCallback(
    (patch: Partial<AutomatedStepNodeData>) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => onChange(patch), 300);
    },
    [onChange]
  );

  const selectedAction = automations.find((a) => a.id === d.actionId);

  const handleActionChange = useCallback(
    (actionId: string) => {
      const action = automations.find((a) => a.id === actionId);
      if (!action) return;
      onChange({ actionId: action.id, actionLabel: action.label, paramValues: {} });
    },
    [automations, onChange]
  );

  const updateParam = useCallback(
    (param: string, value: string) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onChange({ paramValues: { ...d.paramValues, [param]: value } });
      }, 300);
    },
    [d.paramValues, onChange]
  );

  return (
    <div className="flex flex-col gap-4">
      <FormField label="Label">
        <input
          className={inputCls}
          style={inputStyle}
          defaultValue={d.label}
          onChange={(e) => debounced({ label: e.target.value })}
        />
      </FormField>

      <FormField label="Automation Action">
        {loading && (
          <div className="flex items-center gap-2 py-2">
            <Loader2 size={12} className="animate-spin" style={{ color: 'var(--color-text-dim)' }} />
            <span className="text-[11px]" style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-mono)' }}>
              loading actions…
            </span>
          </div>
        )}
        {error && (
          <p className="text-[11px]" style={{ color: '#f87171', fontFamily: 'var(--font-mono)' }}>
            {error}
          </p>
        )}
        {!loading && !error && (
          <select
            className={inputCls}
            style={inputStyle}
            value={d.actionId}
            onChange={(e) => handleActionChange(e.target.value)}
          >
            <option value="" style={{ background: 'var(--color-surface-raised)' }}>
              — select action —
            </option>
            {automations.map((a) => (
              <option key={a.id} value={a.id} style={{ background: 'var(--color-surface-raised)' }}>
                {a.label}
              </option>
            ))}
          </select>
        )}
      </FormField>

      {selectedAction && selectedAction.params.length > 0 && (
        <div
          className="flex flex-col gap-3 p-3 rounded-lg"
          style={{
            background: 'rgba(251,146,60,0.05)',
            border: '1px solid rgba(251,146,60,0.15)',
          }}
        >
          <p
            className="text-[10px] font-medium uppercase tracking-widest"
            style={{ color: 'var(--color-node-auto)', fontFamily: 'var(--font-mono)' }}
          >
            Parameters
          </p>
          {selectedAction.params.map((param) => (
            <FormField key={param} label={param}>
              <input
                className={inputCls}
                style={inputStyle}
                placeholder={param}
                defaultValue={d.paramValues[param] ?? ''}
                onChange={(e) => updateParam(param, e.target.value)}
              />
            </FormField>
          ))}
        </div>
      )}

      <FormField label="Retry on Failure">
        <label
          className="flex items-center gap-2.5 cursor-pointer py-1"
        >
          <div className="relative">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={d.retryOnFailure}
              onChange={(e) => onChange({ retryOnFailure: e.target.checked })}
            />
            <div
              className="w-8 h-4 rounded-full transition-colors peer-checked:bg-orange-500"
              style={{ background: d.retryOnFailure ? 'var(--color-node-auto)' : 'var(--color-border)' }}
            />
            <div
              className="absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform"
              style={{ transform: d.retryOnFailure ? 'translateX(16px)' : 'translateX(0)' }}
            />
          </div>
          <span
            className="text-[12px]"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Retry automatically if step fails
          </span>
        </label>
      </FormField>

      <FormField label="Description">
        <textarea
          className={textareaCls}
          style={inputStyle}
          rows={3}
          defaultValue={d.description}
          onChange={(e) => debounced({ description: e.target.value })}
        />
      </FormField>
    </div>
  );
};

export default AutomatedStepNodeForm;
