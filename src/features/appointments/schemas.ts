import { z } from "zod";

export const createAppointmentSchema = z.object({
  date: z.string().min(1, "Data é obrigatória"),
  time: z.string().min(1, "Horário é obrigatório"),
  roomId: z.string().min(1, "Sala é obrigatória"),
});

export type CreateAppointmentFormData = z.infer<typeof createAppointmentSchema>;
