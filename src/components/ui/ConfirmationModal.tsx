"use client";

import { useEffect, useRef } from "react";
import { XIcon } from "@/components/icons";
import { Button } from "./Button";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "default";
  isLoading?: boolean;
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  variant = "default",
  isLoading = false,
}: ConfirmationModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape" && !isLoading) onClose();
    }

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose, isLoading]);

  function handleOverlayClick(e: React.MouseEvent) {
    if (e.target === overlayRef.current && !isLoading) onClose();
  }

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <div className="bg-white rounded-[5px] w-full max-w-sm shadow-lg">
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-border">
          <h2 className="text-base sm:text-lg font-medium">{title}</h2>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="hover:scale-110 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Fechar"
          >
            <XIcon size={18} />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          <p className="text-sm text-gray-600">{message}</p>
        </div>

        <div className="flex gap-3 p-4 sm:p-6 pt-0">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1"
          >
            {cancelText}
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 ${
              variant === "danger"
                ? "bg-primary-600 hover:bg-primary-700 focus:ring-primary-500/20"
                : ""
            }`}
          >
            {isLoading ? "Processando..." : confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
