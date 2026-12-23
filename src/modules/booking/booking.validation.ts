import { z } from 'zod';
export const createBookingSchema = z.object({
    event_id: z.coerce.number().int().positive(),
    tickets_booked: z.coerce.number().int().min(1).max(1000)
}).strict();
export const bookingIdSchema = z.object({ id: z.coerce.number().int().positive() });
