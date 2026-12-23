import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { allowRoles } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createEventSchema, updateEventSchema, idParamSchema, eventListQuerySchema } from './event.validation';
import { createEvent, listEvents, getEvent, updateEvent, deleteEvent } from './event.controller';

const router = Router();
router.get('/', validate(eventListQuerySchema, 'query'), listEvents);
router.get('/:id', validate(idParamSchema, 'params'), getEvent);
router.post('/', authenticate, allowRoles('organizer'), validate(createEventSchema), createEvent);
router.patch('/:id', authenticate, allowRoles('organizer'), validate(idParamSchema, 'params'), validate(updateEventSchema), updateEvent);
router.delete('/:id', authenticate, allowRoles('organizer'), validate(idParamSchema, 'params'), deleteEvent);
export default router;
