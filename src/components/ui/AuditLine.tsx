interface AuditLineProps {
  label: string;
  value: string;
}

export function AuditLine({ label, value }: AuditLineProps) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <strong className="text-sm text-slate-900 font-medium">{value}</strong>
    </div>
  );
}
