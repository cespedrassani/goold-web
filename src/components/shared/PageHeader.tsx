interface PageHeaderProps {
  title: string;
  description?: string;
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="sticky top-0 z-10 bg-white px-4 sm:pl-8.5 sm:pr-0 justify-center flex flex-col h-20 sm:h-25 border-b border-border">
      <h1 className="text-xl sm:text-[28px] font-semibold">{title}</h1>
      {description && (
        <p className="text-xs sm:text-sm text-muted">{description}</p>
      )}
    </div>
  );
}
