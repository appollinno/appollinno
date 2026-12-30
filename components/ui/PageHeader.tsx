interface PageHeaderProps {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}

export function PageHeader({ eyebrow, title, children }: PageHeaderProps) {
  return (
    <header className="max-w-2xl">
      <p className="type-eyebrow text-accent">{eyebrow}</p>
      <h1 className="mt-2 type-page">{title}</h1>
      {children && <p className="mt-4 text-foreground-muted">{children}</p>}
    </header>
  );
}
