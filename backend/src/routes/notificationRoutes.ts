import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { getNotifications, markAllRead, markRead, deleteNotification } from '../controllers/notificationController.js';

const router = Router();
router.use(protect);

router.get('/', getNotifications);
router.patch('/mark-all-read', markAllRead);
router.patch('/:id/read', markRead);
router.delete('/:id', deleteNotification);

export default router;