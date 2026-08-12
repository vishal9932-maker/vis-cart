import { Router } from 'express';
import { createTicket, getTickets, appendMessage } from '../controllers/supportController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.post('/', createTicket);
router.get('/', getTickets);
router.post('/:ticketId/messages', appendMessage);

export default router;
