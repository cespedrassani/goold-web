"use client";

import { useState } from "react";

interface DateInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  min?: string;
  className?: string;
}

export function DateInput({
  value,
  onChange,
  placeholder = "Selecione",
  min,
  className = "",
}: DateInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className={`relative ${className}`}>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        min={min}
        className={`w-full sm:w-44.25 h-10 px-4 rounded-[5px] border border-border bg-input-bg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors ${
          !value && !isFocused ? "text-transparent" : ""
        }`}
      />
      {!value && !isFocused && (
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted text-sm pointer-events-none">
          {placeholder}
        </span>
      )}
    </div>
  );
}
