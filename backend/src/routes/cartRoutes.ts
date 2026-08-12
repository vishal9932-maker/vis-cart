import { Router } from 'express';
import { getCart, addCartItem, removeCartItem, clearCart } from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', getCart);
router.post('/items', addCartItem);
router.delete('/items/:id', removeCartItem);
router.delete('/', clearCart);

export default router;
