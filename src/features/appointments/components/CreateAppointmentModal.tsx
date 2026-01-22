"use client";

import { useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Modal, Button } from "@/components/ui";
import { ChevronDownIcon } from "@/components/icons";
import { useActiveRooms } from "@/services/rooms";
import { useCreateAppointment } from "../services";
import {
  createAppointmentSchema,
  type CreateAppointmentFormData,
} from "../schemas";

interface CreateAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateAppointmentModal({
  isOpen,
  onClose,
}: CreateAppointmentModalProps) {
  const { data: rooms, isLoading: isLoadingRooms } = useActiveRooms();
  const createAppointment = useCreateAppointment();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<CreateAppointmentFormData>({
    resolver: zodResolver(createAppointmentSchema),
    mode: "onChange",
    defaultValues: {
      date: "",
      time: "",
      roomId: "",
    },
  });

  const handleClose = useCallback(() => {
    reset();
    createAppointment.reset();
    onClose();
  }, [reset, createAppointment, onClose]);

  useEffect(() => {
    if (createAppointment.isSuccess) {
      handleClose();
    }
  }, [createAppointment.isSuccess, handleClose]);

  function onSubmit(data: CreateAppointmentFormData) {
    createAppointment.mutate(
      {
        roomId: data.roomId,
        date: data.date,
        time: data.time,
      },
      {
        onSuccess: () => {
          toast.success("Agendamento criado com sucesso!");
        },
        onError: (error) => {
          const message =
            error instanceof Error
              ? error.message
              : "Erro ao criar agendamento. Tente novamente.";
          toast.error(message);
        },
      },
    );
  }

  const footerContent = (
    <Button
      type="submit"
      form="create-appointment-form"
      className="font-semibold"
      disabled={!isValid || createAppointment.isPending}
    >
      {createAppointment.isPending ? "Confirmando..." : "Confirmar Agendamento"}
    </Button>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Novo Agendamento"
      footer={footerContent}
    >
      <form
        id="create-appointment-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
      >
        <div className="space-y-2">
          <label className="block text-sm">
            Selecione uma <span className="font-semibold">Data</span>{" "}
            <span className="text-xs">(Obrigatório)</span>
          </label>
          <div className="relative">
            <input
              type="date"
              {...register("date")}
              min={new Date().toISOString().split("T")[0]}
              className="w-full h-11 px-4 rounded-[5px] border border-border bg-input-bg text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>
          {errors.date && (
            <p className="text-red-500 text-xs">{errors.date.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm">
            Selecione um <span className="font-semibold">Horário</span>{" "}
            <span className="text-xs">(Obrigatório)</span>
          </label>
          <div className="relative">
            <input
              type="time"
              {...register("time")}
              className="w-full h-11 px-4 rounded-[5px] border border-border bg-input-bg text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>
          {errors.time && (
            <p className="text-red-500 text-xs">{errors.time.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm">
            Selecione uma <span className="font-semibold">Sala</span>{" "}
            <span className="text-xs">(Obrigatório)</span>
          </label>
          <div className="relative">
            <select
              {...register("roomId")}
              disabled={isLoadingRooms}
              className="appearance-none w-full h-11 px-4 pr-12 rounded-[5px] border border-border bg-input-bg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors cursor-pointer disabled:opacity-50"
            >
              <option value="">
                {isLoadingRooms ? "Carregando..." : "Selecione uma Sala"}
              </option>
              {rooms?.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
            <ChevronDownIcon
              size={20}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
            />
          </div>
          {errors.roomId && (
            <p className="text-red-500 text-xs">{errors.roomId.message}</p>
          )}
        </div>
      </form>
    </Modal>
  );
}
