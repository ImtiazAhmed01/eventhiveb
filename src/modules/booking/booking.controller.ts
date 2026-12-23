import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { bookingService } from './booking.service';

export const createBooking = asyncHandler(async (req: Request, res: Response) => success(res, 201, 'Booking created successfully', await bookingService.create(req.body.event_id, req.user!.id, req.body.tickets_booked)));
export const myBookings = asyncHandler(async (req: Request, res: Response) => success(res, 200, 'Bookings retrieved successfully', await bookingService.listMine(req.user!.id)));
export const cancelBooking = asyncHandler(async (req: Request, res: Response) => success(res, 200, 'Booking cancelled successfully', await bookingService.cancel(Number(req.params.id), req.user!.id)));
