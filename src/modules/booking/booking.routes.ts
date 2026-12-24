import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createBookingSchema, bookingIdSchema } from './booking.validation';
import { createBooking, getMyBookings, cancelBooking } from './booking.controller';

const router = Router();

router.use(authenticate);

router.post('/', validate(createBookingSchema), createBooking);
router.get('/', getMyBookings);
router.patch('/:id/cancel', validate(bookingIdSchema, 'params'), cancelBooking);

export default router;
