import { Router } from 'express';
import { getStoreDashboard, registerStore } from '../controllers/storeController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/dashboard', protect, getStoreDashboard);
router.post('/register', protect, registerStore);

export default router;
