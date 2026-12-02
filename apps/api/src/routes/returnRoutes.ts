import { Router } from 'express';
import { requestReturn, approveReturn, getAllReturns } from '../controllers/returnController';
import { protect, restrictTo } from '../middleware/authMiddleware';

const router = Router();

// Customer route
router.post('/', protect, requestReturn);

// Admin routes
router.get('/', protect, restrictTo('ADMIN'), getAllReturns); // Ye line miss ho gayi thi
router.put('/:returnId/approve', protect, restrictTo('ADMIN'), approveReturn);

export default router;