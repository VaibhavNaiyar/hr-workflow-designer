import React, { useCallback, useRef } from 'react';
import type { NodeFormProps } from './types';
import type { StartNodeData } from '../../types';
import FormField, { inputCls, inputStyle, textareaCls } from './shared/FormField';

const TRIGGER_EVENTS = [
  'employee_onboarded',
  'employee_offboarded',
  'role_change_requested',
  'leave_request_submitted',
  'performance_review_due',
];

const StartNodeForm: React.FC<NodeFormProps> = ({ data, onChange }) => {
  const d = data as StartNodeData;
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const debounced = useCallback(
    (patch: Partial<StartNodeData>) => {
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

      <FormField label="Trigger Event">
        <select
          className={inputCls}
          style={inputStyle}
          defaultValue={d.triggerEvent}
          onChange={(e) => onChange({ triggerEvent: e.target.value })}
        >
          {TRIGGER_EVENTS.map((ev) => (
            <option key={ev} value={ev} style={{ background: 'var(--color-surface-raised)' }}>
              {ev}
            </option>
          ))}
        </select>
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

export default StartNodeForm;
