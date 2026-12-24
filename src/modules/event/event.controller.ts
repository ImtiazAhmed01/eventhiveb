import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { eventService } from './event.service';

export const createEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.create(req.body, req.user!.id);
  sendSuccess(res, 201, 'Event created successfully', event);
});

export const listEvents = asyncHandler(async (req: Request, res: Response) => {
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const events = await eventService.list(search);
  sendSuccess(res, 200, 'Events retrieved successfully', events);
});

export const getEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.getById(Number(req.params.id));
  sendSuccess(res, 200, 'Event retrieved successfully', event);
});

export const updateEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.update(Number(req.params.id), req.user!.id, req.body);
  sendSuccess(res, 200, 'Event updated successfully', event);
});

export const deleteEvent = asyncHandler(async (req: Request, res: Response) => {
  await eventService.remove(Number(req.params.id), req.user!.id);
  sendSuccess(res, 200, 'Event deleted successfully', null);
});
