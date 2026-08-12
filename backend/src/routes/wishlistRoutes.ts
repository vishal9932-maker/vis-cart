import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { getWishlist, addToWishlist, removeFromWishlist, toggleWishlist } from '../controllers/wishlistController.js';

const router = Router();
router.use(protect);

router.get('/', getWishlist);
router.post('/', addToWishlist);
router.delete('/:productId', removeFromWishlist);
router.post('/toggle', toggleWishlist);

export default router;