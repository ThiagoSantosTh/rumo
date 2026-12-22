import { type ReactNode } from 'react';

export function Seg<T extends string>({
  value,
  options,
  onChange,
  small,
}: {
  value: T;
  options: { id: T; label: ReactNode }[];
  onChange: (v: T) => void;
  small?: boolean;
}) {
  return (
    <div className={`seg ${small ? 'sm' : ''}`} role="tablist">
      {options.map(o => (
        <button
          key={o.id}
          role="tab"
          aria-selected={o.id === value}
          className={o.id === value ? 'on' : ''}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
