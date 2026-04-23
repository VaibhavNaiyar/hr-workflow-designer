import React, { useCallback, useRef } from 'react';
import type { NodeFormProps } from './types';
import type { EndNodeData } from '../../types';
import FormField, { inputCls, inputStyle, textareaCls } from './shared/FormField';

const EndNodeForm: React.FC<NodeFormProps> = ({ data, onChange }) => {
  const d = data as EndNodeData;
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const debounced = useCallback(
    (patch: Partial<EndNodeData>) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => onChange(patch), 300);
    },
    [onChange]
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

      <FormField label="Outcome">
        <select
          className={inputCls}
          style={inputStyle}
          defaultValue={d.outcome}
          onChange={(e) => onChange({ outcome: e.target.value as EndNodeData['outcome'] })}
        >
          <option value="success" style={{ background: 'var(--color-surface-raised)' }}>Success</option>
          <option value="failure" style={{ background: 'var(--color-surface-raised)' }}>Failure</option>
          <option value="cancelled" style={{ background: 'var(--color-surface-raised)' }}>Cancelled</option>
        </select>
      </FormField>

      <FormField label="Notification">
        <label className="flex items-center gap-2.5 cursor-pointer py-1">
          <div className="relative">
            <input
              type="checkbox"
              className="sr-only"
              checked={d.notifyOnComplete}
              onChange={(e) => onChange({ notifyOnComplete: e.target.checked })}
            />
            <div
              className="w-8 h-4 rounded-full transition-colors"
              style={{ background: d.notifyOnComplete ? 'var(--color-node-start)' : 'var(--color-border)' }}
            />
            <div
              className="absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform"
              style={{ transform: d.notifyOnComplete ? 'translateX(16px)' : 'translateX(0)' }}
            />
          </div>
          <span className="text-[12px]" style={{ color: 'var(--color-text-muted)' }}>
            Notify stakeholders on completion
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

export default EndNodeForm;
