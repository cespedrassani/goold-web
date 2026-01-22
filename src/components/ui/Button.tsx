import { ButtonHTMLAttributes, forwardRef } from "react";

type ButtonVariant = "primary" | "outline";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  outline:
    "bg-transparent border border-primary text-primary hover:bg-primary/5",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "primary", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`w-full h-11 px-7.5 py-2.25 rounded-[5px] font-medium text-base/5.5 transition-all duration-200 disabled:bg-disabled disabled:cursor-not-allowed ring-0 active:scale-102 cursor-pointer
          ${variantStyles[variant]}
          ${className}
        `}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
