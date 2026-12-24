import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { bookingService } from './booking.service';

export const createBooking = asyncHandler(async (req: Request, res: Response) => {
  const booking = await bookingService.create(
    req.body.event_id,
    req.user!.id,
    req.body.tickets_booked
  );
  sendSuccess(res, 201, 'Tickets booked successfully', booking);
});

export const getMyBookings = asyncHandler(async (req: Request, res: Response) => {
  const bookings = await bookingService.listMyBookings(req.user!.id);
  sendSuccess(res, 200, 'Bookings retrieved successfully', bookings);
});

export const cancelBooking = asyncHandler(async (req: Request, res: Response) => {
  const booking = await bookingService.cancel(Number(req.params.id), req.user!.id);
  sendSuccess(res, 200, 'Booking cancelled successfully', booking);
});
