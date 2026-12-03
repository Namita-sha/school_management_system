type Tone = 'green' | 'amber' | 'red' | 'grey';

interface StatusBadgeProps {
  label: string;
  tone: Tone;
}

const toneClasses: Record<Tone, string> = {
  green: 'bg-green-100 text-green-800',
  amber: 'bg-amber-100 text-amber-800',
  red: 'bg-red-100 text-red-800',
  grey: 'bg-gray-100 text-gray-700',
};

export default function StatusBadge({ label, tone }: StatusBadgeProps) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${toneClasses[tone]}`}>
      {label}
    </span>
  );
}