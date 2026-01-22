interface BadgeProps {
  variant?:
    | "default"
    | "success"
    | "warning"
    | "error"
    | "info"
    | "outline"
    | "teal"
    | "coral";
  children: React.ReactNode;
  className?: string;
}

const variantStyles = {
  default: "bg-gray-100 text-gray-800",
  success: "bg-green-100 text-green-800",
  warning: "bg-yellow-100 text-yellow-800",
  error: "bg-red-100 text-red-800",
  info: "bg-blue-100  border border-blue-700 text-blue-800",
  outline: "bg-[#F5F5F5] border border-[#A4AAAD] text-[#676767]",
  teal: "bg-[##DBFFFA] border border-[#10C3A9] text-[#10C3A9]",
  coral: "bg-[#FFF5F5] border border-[#FF0000] text-[#EA0000]",
};

export function Badge({
  variant = "default",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-4 py-1 rounded-full text-xs font-medium ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
