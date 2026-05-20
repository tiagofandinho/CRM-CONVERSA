import type { LucideIcon } from 'lucide-react';

interface SectionTitleProps {
  icon: LucideIcon;
  title: string;
  action?: string;
  onAction?: () => void;
}

export function SectionTitle({ icon: Icon, title, action, onAction }: SectionTitleProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2 text-slate-700">
        <Icon size={18} />
        <strong className="text-sm font-semibold">{title}</strong>
      </div>
      {action && (
        <button
          onClick={onAction}
          className="text-xs text-[#155B9C] font-medium hover:underline"
        >
          {action}
        </button>
      )}
    </div>
  );
}
