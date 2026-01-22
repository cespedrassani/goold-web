"use client";

import { useState, useRef, useEffect } from "react";
import { ClockIcon } from "@/components/icons";

interface TimeRangeInputProps {
  startTime: string;
  endTime: string;
  onChange: (startTime: string, endTime: string) => void;
  className?: string;
}

const validateTime = (hours: string, minutes: string): boolean => {
  const h = parseInt(hours, 10);
  const m = parseInt(minutes, 10);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
};

const validateTimeRange = (
  startHours: string,
  startMinutes: string,
  endHours: string,
  endMinutes: string,
): { isValid: boolean; error: string } => {
  const startH = parseInt(startHours, 10);
  const startM = parseInt(startMinutes, 10);
  const endH = parseInt(endHours, 10);
  const endM = parseInt(endMinutes, 10);

  if (startH > 23 || endH > 23) {
    return { isValid: false, error: "Hora inválida (máx: 23)" };
  }
  if (startM > 59 || endM > 59) {
    return { isValid: false, error: "Minutos inválidos (máx: 59)" };
  }

  const startTotal = startH * 60 + startM;
  const endTotal = endH * 60 + endM;

  if (endTotal <= startTotal) {
    return {
      isValid: false,
      error: "Horário final deve ser maior que inicial",
    };
  }

  return { isValid: true, error: "" };
};

export function TimeRangeInput({
  startTime,
  endTime,
  onChange,
  className = "",
}: TimeRangeInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [cursorPosition, setCursorPosition] = useState(0);
  const [error, setError] = useState("");

  const formatValue = (start: string, end: string) => {
    return `${start} - ${end}`;
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue(formatValue(startTime, endTime));
  }, [startTime, endTime]);

  const applyMask = (
    input: string,
    prevValue: string,
    prevCursor: number,
  ): { value: string; cursor: number } => {
    const digits = input.replace(/\D/g, "");

    const limitedDigits = digits.slice(0, 8);

    let masked = "";
    let digitIndex = 0;

    for (let i = 0; i < limitedDigits.length && i < 8; i++) {
      if (i === 2 || i === 6) {
        masked += ":";
      }
      if (i === 4) {
        masked += " - ";
      }
      masked += limitedDigits[i];
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      digitIndex++;
    }

    let newCursor = 0;
    let digitsBeforeCursor = 0;

    for (let i = 0; i < prevCursor && i < prevValue.length; i++) {
      if (/\d/.test(prevValue[i])) {
        digitsBeforeCursor++;
      }
    }

    if (input.length > prevValue.length) {
      digitsBeforeCursor = Math.min(
        digitsBeforeCursor + 1,
        limitedDigits.length,
      );
    }

    let currentDigits = 0;
    for (let i = 0; i < masked.length; i++) {
      if (currentDigits >= digitsBeforeCursor) {
        newCursor = i;
        break;
      }
      if (/\d/.test(masked[i])) {
        currentDigits++;
      }
      newCursor = i + 1;
    }

    return { value: masked, cursor: newCursor };
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    const cursor = e.target.selectionStart || 0;

    const { value: newValue, cursor: newCursor } = applyMask(
      input,
      value,
      cursor,
    );
    setValue(newValue);
    setCursorPosition(newCursor);

    const digits = newValue.replace(/\D/g, "");
    if (digits.length >= 4) {
      const startHours = digits.slice(0, 2);
      const startMinutes = digits.slice(2, 4);
      const endHours = digits.length >= 6 ? digits.slice(4, 6) : "00";
      const endMinutes = digits.length >= 8 ? digits.slice(6, 8) : "00";

      if (digits.length === 8) {
        const validation = validateTimeRange(
          startHours,
          startMinutes,
          endHours,
          endMinutes,
        );
        setError(validation.error);

        if (validation.isValid) {
          const newStartTime = `${startHours}:${startMinutes}`;
          const newEndTime = `${endHours}:${endMinutes}`;
          onChange(newStartTime, newEndTime);
        }
      } else {
        const startValid = validateTime(startHours, startMinutes);
        if (!startValid) {
          setError("Horário inicial inválido");
        } else if (digits.length >= 6 && !validateTime(endHours, endMinutes)) {
          setError("Horário final inválido");
        } else {
          setError("");
          const newStartTime = `${startHours}:${startMinutes}`;
          const newEndTime =
            digits.length >= 8 ? `${endHours}:${endMinutes}` : endTime;
          onChange(newStartTime, newEndTime);
        }
      }
    } else {
      setError("");
    }
  };

  useEffect(() => {
    if (inputRef.current && document.activeElement === inputRef.current) {
      inputRef.current.setSelectionRange(cursorPosition, cursorPosition);
    }
  }, [value, cursorPosition]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const cursor = inputRef.current?.selectionStart || 0;

    if (["ArrowLeft", "ArrowRight", "Home", "End", "Tab"].includes(e.key)) {
      return;
    }

    if (e.key === "Backspace") {
      e.preventDefault();
      const digits = value.replace(/\D/g, "");

      let digitPos = 0;
      for (let i = 0; i < cursor; i++) {
        if (/\d/.test(value[i])) {
          digitPos++;
        }
      }

      if (digitPos > 0) {
        const newDigits =
          digits.slice(0, digitPos - 1) + digits.slice(digitPos);
        const { value: newValue, cursor: newCursor } = applyMask(
          newDigits,
          value,
          cursor - 1,
        );
        setValue(newValue);
        setCursorPosition(Math.max(0, newCursor));
        setError("");

        if (newDigits.length >= 4) {
          const newStartTime = `${newDigits.slice(0, 2)}:${newDigits.slice(2, 4)}`;
          const newEndTime =
            newDigits.length >= 8
              ? `${newDigits.slice(4, 6)}:${newDigits.slice(6, 8)}`
              : endTime;
          onChange(newStartTime, newEndTime);
        }
      }
      return;
    }

    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <div className={`${className}`}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="00:00 - 00:00"
          className={`w-full h-11 px-4 pr-12 rounded-[5px] border bg-input-bg text-sm focus:outline-none focus:ring-2 transition-colors ${
            error
              ? "border-red-500 focus:ring-red-500/20 focus:border-red-500"
              : "border-border focus:ring-primary/20 focus:border-primary"
          }`}
        />
        <ClockIcon
          size={20}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
        />
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}
