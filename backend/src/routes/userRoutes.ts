import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { getProfile, updateProfile, getAddresses, addAddress, deleteAddress } from '../controllers/userController.js';

const router = Router();
router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/addresses', getAddresses);
router.post('/addresses', addAddress);
router.delete('/addresses/:id', deleteAddress);

export default router;