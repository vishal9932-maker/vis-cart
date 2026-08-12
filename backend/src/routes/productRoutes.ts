import { Router } from 'express';
import { getProducts, getCategories, getProductBySlug, createProduct, updateProduct, deleteProduct, getAIReviewSummary, getAIRecommendations } from '../controllers/productController.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = Router();

router.get('/', getProducts);
router.get('/categories', getCategories);
router.post('/', protect, restrictTo('SELLER', 'ADMIN', 'SUPERADMIN'), createProduct);
router.patch('/:id', protect, restrictTo('SELLER', 'ADMIN', 'SUPERADMIN'), updateProduct);
router.delete('/:id', protect, restrictTo('SELLER', 'ADMIN', 'SUPERADMIN'), deleteProduct);
router.get('/slug/:slug', getProductBySlug);
router.get('/:id/ai-summary', getAIReviewSummary);
router.get('/:id/ai-recommendations', getAIRecommendations);

export default router;
