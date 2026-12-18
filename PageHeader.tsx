export function PageHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <header className="px-5 pt-8 pb-4">
      {sub && <p className="text-sm font-medium text-muted-foreground">{sub}</p>}
      <h1 className="font-display text-4xl font-extrabold tracking-tight">{title}</h1>
    </header>
  );
}
