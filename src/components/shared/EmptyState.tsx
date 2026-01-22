import { NotFound } from "@/components/images/NotFound";

interface EmptyStateProps {
  message?: string;
}

export function EmptyState({
  message = "Nada por aqui ainda...",
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <NotFound size={160} className="mb-5" />
      <p className="text-lg font-semibold text-foreground">{message}</p>
    </div>
  );
}
