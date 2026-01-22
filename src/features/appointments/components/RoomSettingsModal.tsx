"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Modal, Button, TimeRangeInput } from "@/components/ui";
import { ChevronDownIcon, XIcon } from "@/components/icons";
import {
  useActiveRooms,
  useCreateRoom,
  useUpdateRoom,
  useDeleteRoom,
} from "@/services/rooms";

interface RoomSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface RoomFormData {
  id?: string;
  name: string;
  startTime: string;
  endTime: string;
  appointmentBlockDuration: number;
  isNew?: boolean;
}

const SLOT_DURATION_OPTIONS = [
  { value: 15, label: "15 minutos" },
  { value: 30, label: "30 minutos" },
  { value: 45, label: "45 minutos" },
  { value: 60, label: "1 hora" },
  { value: 90, label: "1 hora e 30 minutos" },
  { value: 120, label: "2 horas" },
];

const DEFAULT_ROOM: RoomFormData = {
  name: "",
  startTime: "08:00",
  endTime: "18:00",
  appointmentBlockDuration: 30,
  isNew: true,
};

export function RoomSettingsModal({ isOpen, onClose }: RoomSettingsModalProps) {
  const { data: rooms, isLoading } = useActiveRooms();
  const createRoom = useCreateRoom();
  const updateRoom = useUpdateRoom();
  const deleteRoom = useDeleteRoom();

  const [roomsData, setRoomsData] = useState<RoomFormData[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (rooms && rooms.length > 0) {
      setRoomsData(
        rooms.map((room) => ({
          id: room.id,
          name: room.name,
          startTime: room.startTime || "08:00",
          endTime: room.endTime || "18:00",
          appointmentBlockDuration: room.appointmentBlockDuration || 30,
        })),
      );
    } else if (rooms && rooms.length === 0) {
      setRoomsData([{ ...DEFAULT_ROOM }]);
    }
  }, [rooms]);

  const handleAddRoom = () => {
    setRoomsData([...roomsData, { ...DEFAULT_ROOM }]);
  };

  const handleRemoveRoom = (index: number) => {
    const room = roomsData[index];
    if (room.id && !room.isNew) {
      deleteRoom.mutate(room.id, {
        onError: (error) => {
          const message =
            error instanceof Error
              ? error.message
              : "Erro ao remover sala. Tente novamente.";
          toast.error(message);
        },
      });
    }
    setRoomsData(roomsData.filter((_, i) => i !== index));
  };

  const handleRoomChange = (
    index: number,
    field: keyof RoomFormData,
    value: string | number,
  ) => {
    setRoomsData((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleTimeRangeChange = (
    index: number,
    startTime: string,
    endTime: string,
  ) => {
    setRoomsData((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], startTime, endTime };
      return updated;
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      for (const room of roomsData) {
        if (room.isNew) {
          await createRoom.mutateAsync({
            name: room.name,
            startTime: room.startTime,
            endTime: room.endTime,
            appointmentBlockDuration: room.appointmentBlockDuration,
          });
        } else if (room.id) {
          await updateRoom.mutateAsync({
            id: room.id,
            data: {
              name: room.name,
              startTime: room.startTime,
              endTime: room.endTime,
              appointmentBlockDuration: room.appointmentBlockDuration,
            },
          });
        }
      }
      toast.success("Configurações salvas com sucesso!");
      onClose();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Erro ao salvar configurações. Tente novamente.";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const footerContent = (
    <Button
      onClick={handleSave}
      disabled={isSaving || roomsData.some((r) => !r.name)}
      className="w-full font-semibold"
    >
      {isSaving ? "Salvando..." : "Salvar"}
    </Button>
  );

  if (isLoading) {
    return null;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Ajustes de agendamento"
      footer={footerContent}
      className="max-h-125 overflow-y-auto"
    >
      <div className="space-y-6">
        {roomsData.map((room, index) => (
          <div key={room.id || `new-${index}`} className="space-y-4">
            {index > 0 && <hr className="border-border" />}

            <div className="space-y-2">
              <label className="block text-sm font-medium">Nome da sala</label>
              <div className="relative">
                <input
                  type="text"
                  value={room.name}
                  onChange={(e) =>
                    handleRoomChange(index, "name", e.target.value)
                  }
                  placeholder="Ex: Sala 012"
                  className="w-full h-11 px-4 rounded-[5px] border border-border bg-input-bg text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
                {roomsData.length > 1 && (
                  <button
                    onClick={() => handleRemoveRoom(index)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors"
                    title="Remover sala"
                  >
                    <XIcon size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium">
                Horário Inicial & Final da sala
              </label>
              <TimeRangeInput
                startTime={room.startTime}
                endTime={room.endTime}
                onChange={(startTime, endTime) =>
                  handleTimeRangeChange(index, startTime, endTime)
                }
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium">
                Bloco de Horários de agendamento
              </label>
              <div className="relative">
                <select
                  value={room.appointmentBlockDuration}
                  onChange={(e) =>
                    handleRoomChange(
                      index,
                      "appointmentBlockDuration",
                      Number(e.target.value),
                    )
                  }
                  className="appearance-none w-full h-11 px-4 pr-12 rounded-[5px] border border-border bg-input-bg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors cursor-pointer"
                >
                  {SLOT_DURATION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon
                  size={20}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                />
              </div>
            </div>
          </div>
        ))}

        <hr className="border-border" />

        <button
          onClick={handleAddRoom}
          className="flex items-center gap-2 text-sm font-semibold hover:opacity-70 transition-opacity"
        >
          <span className="text-lg">+</span>
          Adicionar nova sala
        </button>
      </div>
    </Modal>
  );
}
