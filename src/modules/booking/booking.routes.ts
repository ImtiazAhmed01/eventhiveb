import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { allowRoles } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createBookingSchema, bookingIdSchema } from './booking.validation';
import { createBooking, myBookings, cancelBooking } from './booking.controller';

const router = Router();
router.use(authenticate);
router.get('/my-bookings', myBookings);
router.post('/', allowRoles('attendee'), validate(createBookingSchema), createBooking);
router.patch('/:id/cancel', validate(bookingIdSchema, 'params'), cancelBooking);
export default router;
