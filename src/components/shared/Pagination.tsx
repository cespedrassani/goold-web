"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  return (
    <div className="flex items-center justify-center gap-1.5 mt-6">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="w-4.25 h-4.5 flex items-center justify-center rounded-sm bg-primary text-primary-foreground disabled:bg-disabled disabled:cursor-not-allowed hover:bg-primary/80 transition-colors"
        aria-label="Página anterior"
      >
        <ChevronLeftIcon size={14} />
      </button>

      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`
            w-[25.2] h-6.5 flex items-center justify-center rounded-[5px] text-xs font-medium transition-colors
            ${
              currentPage === page
                ? "bg-primary text-primary-foreground"
                : "bg-primary text-primary-foreground hover:bg-primary/80"
            }
          `}
        >
          {page}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="w-4.25 h-4.5 flex items-center justify-center rounded-sm bg-primary text-primary-foreground disabled:bg-disabled disabled:cursor-not-allowed hover:bg-primary/80 transition-colors"
        aria-label="Próxima página"
      >
        <ChevronRightIcon size={14} />
      </button>
    </div>
  );
}
