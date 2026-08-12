import { Router } from 'express';
import {
    signup,
    login,
    googleLogin,
    sendOTP,
    verifyOTP,
    forgotPassword,
    resetPassword,
    getMe,
    toggle2FA
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/otp/send', sendOTP);
router.post('/otp/verify', verifyOTP);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

router.get('/me', protect, getMe);
router.post('/2fa/toggle', protect, toggle2FA);

export default router;
