import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { eventService } from './event.service';

export const createEvent = asyncHandler(async (req: Request, res: Response) => success(res, 201, 'Event created successfully', await eventService.create(req.body, req.user!.id)));
export const listEvents = asyncHandler(async (req: Request, res: Response) => success(res, 200, 'Events retrieved successfully', await eventService.list(req.query)));
export const getEvent = asyncHandler(async (req: Request, res: Response) => success(res, 200, 'Event retrieved successfully', await eventService.get(Number(req.params.id))));
export const updateEvent = asyncHandler(async (req: Request, res: Response) => success(res, 200, 'Event updated successfully', await eventService.update(Number(req.params.id), req.user!.id, req.body)));
export const deleteEvent = asyncHandler(async (req: Request, res: Response) => { await eventService.remove(Number(req.params.id), req.user!.id); success(res, 200, 'Event deleted successfully', null); });
