"use client";

import { useEffect, useRef } from "react";
import { XIcon } from "@/components/icons";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer,
  className = "",
}: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  function handleOverlayClick(e: React.MouseEvent) {
    if (e.target === overlayRef.current) onClose();
  }

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <div className="bg-white rounded-[5px] w-full max-w-93.75 max-h-[calc(100vh-2rem)] shadow-lg flex flex-col">
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-border shrink-0">
          <h2 className="text-base sm:text-lg font-medium">{title}</h2>
          <button
            onClick={onClose}
            className="hover:scale-110 transition-all cursor-pointer"
            aria-label="Fechar"
          >
            <XIcon size={18} />
          </button>
        </div>
        <div className={`p-4 sm:p-6 overflow-y-auto flex-1 ${className}`}>
          {children}
        </div>
        {footer && (
          <div className="p-4 sm:p-6 border-t border-border shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
