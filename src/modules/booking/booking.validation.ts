import { z } from 'zod';

export const createBookingSchema = z.object({
  event_id: z.coerce.number().int().positive(),
  tickets_booked: z.coerce.number().int().min(1, 'Must be at least 1').max(1000)
});

export const bookingIdSchema = z.object({
  id: z.coerce.number().int().positive()
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
