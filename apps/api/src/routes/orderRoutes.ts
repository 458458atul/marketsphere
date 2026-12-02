import { Router } from 'express';
import { createOrder } from '../controllers/orderController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.use(protect); // Login zaroori hai order dene ke liye
router.post('/', createOrder);

export default router;