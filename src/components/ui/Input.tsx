"use client";

import { InputHTMLAttributes, forwardRef, useState } from "react";
import { EyeIcon, EyeOffIcon } from "../icons";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, type, className = "", ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";

    return (
      <div className="w-full space-y-2.5">
        <label className="block text-sm/5 font-medium">
          {label}
          {props.required && (
            <span className="text-xs/5 font-normal ml-1">(Obrigatório)</span>
          )}
        </label>
        <div className="relative">
          <input
            ref={ref}
            type={isPassword && showPassword ? "text" : type}
            className={`
              w-full px-3 py-2.5 rounded-md border border-border
              bg-input-bg text-foreground text-sm
              placeholder:text-muted
              focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
              transition-colors duration-200
              ${error ? "border-red-500" : ""}
              ${isPassword ? "pr-10" : ""}
              ${className}
            `}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors"
              tabIndex={-1}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          )}
        </div>
        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
