import React, { useCallback, useRef } from 'react';
import type { NodeFormProps } from './types';
import type { TaskNodeData } from '../../types';
import FormField, { inputCls, inputStyle, textareaCls } from './shared/FormField';
import KeyValueField from './shared/KeyValueField';

const TaskNodeForm: React.FC<NodeFormProps> = ({ data, onChange }) => {
  const d = data as TaskNodeData;
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const debounced = useCallback(
    (patch: Partial<TaskNodeData>) => {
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

      <FormField label="Assignee">
        <input
          className={inputCls}
          style={inputStyle}
          placeholder="name or email"
          defaultValue={d.assignee}
          onChange={(e) => debounced({ assignee: e.target.value })}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Priority">
          <select
            className={inputCls}
            style={inputStyle}
            defaultValue={d.priority}
            onChange={(e) => onChange({ priority: e.target.value as TaskNodeData['priority'] })}
          >
            <option value="low" style={{ background: 'var(--color-surface-raised)' }}>Low</option>
            <option value="medium" style={{ background: 'var(--color-surface-raised)' }}>Medium</option>
            <option value="high" style={{ background: 'var(--color-surface-raised)' }}>High</option>
          </select>
        </FormField>

        <FormField label="Due (days)">
          <input
            className={inputCls}
            style={inputStyle}
            type="number"
            min={1}
            defaultValue={d.dueInDays}
            onChange={(e) => debounced({ dueInDays: parseInt(e.target.value, 10) || 1 })}
          />
        </FormField>
      </div>

      <FormField label="Description">
        <textarea
          className={textareaCls}
          style={inputStyle}
          rows={3}
          defaultValue={d.description}
          onChange={(e) => debounced({ description: e.target.value })}
        />
      </FormField>

      <KeyValueField
        label="Metadata"
        pairs={d.metadata}
        onChange={(metadata) => onChange({ metadata })}
      />
    </div>
  );
};

export default TaskNodeForm;
