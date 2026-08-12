import { Router } from 'express';
import { searchProducts, searchSuggestions } from '../controllers/searchController.js';

const router = Router();

router.get('/', searchProducts);
router.get('/suggestions', searchSuggestions);

export default router;