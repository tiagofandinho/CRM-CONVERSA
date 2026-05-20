type StatusTone = 'success' | 'warning' | 'muted';

const TONE_CLASSES: Record<StatusTone, string> = {
  success: 'bg-green-100 text-green-700',
  warning: 'bg-yellow-100 text-yellow-700',
  muted:   'bg-slate-100 text-slate-500',
};

interface StatusPillProps {
  label: string;
  tone: StatusTone;
}

export function StatusPill({ label, tone }: StatusPillProps) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${TONE_CLASSES[tone]}`}>
      {label}
    </span>
  );
}
