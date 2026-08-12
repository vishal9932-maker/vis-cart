import { Router } from 'express';
import { saveOrUpdateLocation, getMyLocation } from '../controllers/locationController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Secure location endpoints
router.use(protect);

router.post('/', saveOrUpdateLocation);
router.get('/', getMyLocation);

export default router;
