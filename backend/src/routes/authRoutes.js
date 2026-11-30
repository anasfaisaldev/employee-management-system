import { Router } from 'express';
import { login, me, register } from '../controllers/authController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();
router.post('/login', login);                              // public
router.get('/me', protect, me);                            // logged-in
router.post('/register', protect, authorize('Admin'), register); // sirf Admin
export default router;
