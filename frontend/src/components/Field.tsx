import { useId, useState, type ReactNode } from 'react';

type FieldProps = {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  error?: string | null;
  describedBy?: string;
  maxLength?: number;
  inputMode?: 'email' | 'text';
  children?: ReactNode;
};

export function Field({
  label,
  name,
  type = 'text',
  value,
  onChange,
  autoComplete,
  error,
  describedBy,
  maxLength,
  inputMode,
  children,
}: FieldProps) {
  const generatedId = useId();
  const id = `${name}-${generatedId}`;
  const errorId = `${id}-error`;
  const [visible, setVisible] = useState(false);
  const inputType = type === 'password' && visible ? 'text' : type;
  const described = [error ? errorId : null, describedBy].filter(Boolean).join(' ') || undefined;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className={type === 'password' ? 'control control-password' : 'control'}>
        <input
          id={id}
          name={name}
          type={inputType}
          value={value}
          maxLength={maxLength}
          autoComplete={autoComplete}
          autoCapitalize={type === 'email' ? 'none' : undefined}
          spellCheck={type === 'email' || type === 'password' ? false : undefined}
          inputMode={inputMode}
          aria-invalid={error ? true : undefined}
          aria-describedby={described}
          aria-required="true"
          onChange={(event) => onChange(event.target.value)}
        />
        {type === 'password' ? (
          <button
            type="button"
            className="visibility"
            aria-pressed={visible}
            onClick={() => setVisible((current) => !current)}
          >
            {visible ? 'Hide' : 'Show'}
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} className="field-error">
          {error}
        </p>
      ) : null}
      {children}
    </div>
  );
}
