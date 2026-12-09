import type { ReactNode } from 'react';

type Tone = 'default' | 'warning' | 'danger' | 'success';

interface IconButtonProps {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  tone?: Tone;
  disabled?: boolean;
}

const toneClass: Record<Tone, string> = {
  default: 'text-brand hover:bg-brand-soft',
  warning: 'text-amber-600 hover:bg-amber-50',
  danger: 'text-red-600 hover:bg-red-50',
  success: 'text-green-600 hover:bg-green-50',
};

export default function IconButton({ icon, label, onClick, tone = 'default', disabled = false }: IconButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg p-2 text-lg transition disabled:opacity-40 ${toneClass[tone]}`}
    >
      {icon}
    </button>
  );
}