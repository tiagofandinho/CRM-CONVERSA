interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
}

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <div className="mb-8">
      <span className="text-xs font-semibold text-[#155B9C] uppercase tracking-wider">{eyebrow}</span>
      <h1 className="text-2xl font-bold text-slate-900 mt-1">{title}</h1>
      {description && <p className="text-slate-500 mt-1">{description}</p>}
    </div>
  );
}
