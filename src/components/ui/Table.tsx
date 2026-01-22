import { EmptyState } from "../shared";
import type { SortOrder } from "@/types";

interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (item: T) => React.ReactNode;
  className?: string;
  sortable?: boolean;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[] | T;
  keyExtractor: (item: T) => string | number;
  rowClassName?: (item: T) => string;
  isLoading?: boolean;
  emptyMessage?: string;
  sortBy?: string;
  sortOrder?: SortOrder;
  onSort?: (key: string) => void;
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  rowClassName,
  isLoading,
  emptyMessage = "Nenhum registro encontrado",
  sortBy,
  sortOrder,
  onSort,
}: TableProps<T>) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (Array.isArray(data) && data.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            {columns.map((column) => {
              const isSorted = sortBy === column.key;
              const isAsc = sortOrder === "asc";

              return (
                <th
                  key={String(column.key)}
                  className={`text-left text-xs font-medium px-2 sm:px-4 py-3 whitespace-nowrap ${column.className || ""} ${
                    column.sortable
                      ? "cursor-pointer select-none hover:bg-gray-50"
                      : ""
                  }`}
                  onClick={() =>
                    column.sortable && onSort?.(String(column.key))
                  }
                >
                  <span className="inline-flex items-center gap-1">
                    {column.header}
                    {column.sortable && (
                      <span className="inline-flex text-[11px]">
                        <span
                          className={
                            isSorted && isAsc ? "text-primary" : "text-gray-300"
                          }
                        >
                          ↑
                        </span>
                        <span
                          className={
                            isSorted && !isAsc
                              ? "text-primary"
                              : "text-gray-300"
                          }
                        >
                          ↓
                        </span>
                      </span>
                    )}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {Array.isArray(data) &&
            data.map((item) => (
              <tr
                key={keyExtractor(item)}
                className={`border-b border-border last:border-b-0 transition-colors ${rowClassName?.(item) || "hover:bg-gray-50"}`}
              >
                {columns.map((column) => (
                  <td
                    key={String(column.key)}
                    className={`px-2 sm:px-4 py-3 text-sm ${column.className || ""}`}
                  >
                    {column.render
                      ? column.render(item)
                      : String(item[column.key as keyof T] ?? "-")}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
