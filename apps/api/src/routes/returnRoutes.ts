import { Router } from 'express';
import { requestReturn, approveReturn } from '../controllers/returnController';
import { protect, restrictTo } from '../middleware/authMiddleware';

const router = Router();

// Customer route
router.post('/', protect, requestReturn);

// Admin route
router.put('/:returnId/approve', protect, restrictTo('ADMIN'), approveReturn);

export default router;