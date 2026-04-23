import React from 'react';

interface FormFieldProps {
  label: string;
  children: React.ReactNode;
}

const FormField: React.FC<FormFieldProps> = ({ label, children }) => (
  <div className="flex flex-col gap-1.5">
    <label
      className="text-[10px] font-medium uppercase tracking-widest"
      style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
    >
      {label}
    </label>
    {children}
  </div>
);

const sharedInput = [
  'text-[12px] w-full rounded-md px-3 py-2 outline-none transition-colors',
  'placeholder:text-[var(--color-text-dim)]',
].join(' ');

const sharedStyle = {
  background: 'var(--color-surface-raised)',
  border: '1px solid var(--color-border)',
  color: 'var(--color-text)',
  fontFamily: 'var(--font-body)',
};

export const inputCls = sharedInput;
export const textareaCls = `${sharedInput} resize-none`;
export const selectCls = sharedInput;
export const inputStyle = sharedStyle;

export default FormField;
