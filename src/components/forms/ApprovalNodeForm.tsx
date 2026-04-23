import React, { useCallback, useRef, useState } from 'react';
import { X, Plus } from 'lucide-react';
import type { NodeFormProps } from './types';
import type { ApprovalNodeData } from '../../types';
import FormField, { inputCls, inputStyle, textareaCls } from './shared/FormField';

const ApprovalNodeForm: React.FC<NodeFormProps> = ({ data, onChange }) => {
  const d = data as ApprovalNodeData;
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const [approverInput, setApproverInput] = useState('');

  const debounced = useCallback(
    (patch: Partial<ApprovalNodeData>) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => onChange(patch), 300);
    },
    [onChange]
  );

  const addApprover = useCallback(() => {
    const trimmed = approverInput.trim();
    if (!trimmed) return;
    onChange({ approvers: [...d.approvers, trimmed] });
    setApproverInput('');
  }, [approverInput, d.approvers, onChange]);

  const removeApprover = useCallback(
    (index: number) => onChange({ approvers: d.approvers.filter((_, i) => i !== index) }),
    [d.approvers, onChange]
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

      <FormField label="Approvers">
        <div className="flex gap-2">
          <input
            className={inputCls}
            style={inputStyle}
            placeholder="name or email"
            value={approverInput}
            onChange={(e) => setApproverInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addApprover()}
          />
          <button
            onClick={addApprover}
            type="button"
            className="w-8 h-8 flex items-center justify-center rounded-md shrink-0 transition-colors"
            style={{
              background: 'rgba(167,139,250,0.1)',
              border: '1px solid rgba(167,139,250,0.25)',
              color: 'var(--color-node-approval)',
            }}
          >
            <Plus size={13} />
          </button>
        </div>
        {d.approvers.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-1">
            {d.approvers.map((a, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded"
                style={{
                  background: 'rgba(167,139,250,0.08)',
                  border: '1px solid rgba(167,139,250,0.2)',
                  color: 'var(--color-node-approval)',
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {a}
                <button onClick={() => removeApprover(i)} type="button">
                  <X size={10} />
                </button>
              </span>
            ))}
          </div>
        )}
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Threshold">
          <input
            className={inputCls}
            style={inputStyle}
            type="number"
            min={1}
            defaultValue={d.approvalThreshold}
            onChange={(e) => debounced({ approvalThreshold: parseInt(e.target.value, 10) || 1 })}
          />
        </FormField>

        <FormField label="Escalate (days)">
          <input
            className={inputCls}
            style={inputStyle}
            type="number"
            min={1}
            defaultValue={d.escalationAfterDays}
            onChange={(e) => debounced({ escalationAfterDays: parseInt(e.target.value, 10) || 1 })}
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
    </div>
  );
};

export default ApprovalNodeForm;
