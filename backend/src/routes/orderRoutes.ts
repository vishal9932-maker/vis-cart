import { Router } from 'express';
import { createOrder, getOrderHistory, getOrderById, validateCoupon } from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.post('/', createOrder);
router.post('/coupon/validate', validateCoupon);
router.get('/history', getOrderHistory);
router.get('/:id', getOrderById);

export default router;

