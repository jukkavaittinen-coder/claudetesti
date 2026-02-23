import { LucideIcon } from "lucide-react";

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, icon: Icon, actions }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div className="flex items-start gap-3">
        {Icon && (
          <div className="p-2 bg-stone-100 rounded-xl">
            <Icon className="h-6 w-6 text-stone-700" />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold text-stone-900">{title}</h1>
          {description && <p className="text-sm text-stone-500 mt-0.5">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
