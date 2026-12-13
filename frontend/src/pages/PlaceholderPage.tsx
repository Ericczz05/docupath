interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
        {description}
      </div>
    </div>
  );
}
