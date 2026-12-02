import { Router } from 'express';
import { createOrder, getMyOrders } from '../controllers/orderController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.use(protect); // Login zaroori hai order dene aur dekhne ke liye

router.post('/', createOrder);
router.get('/', getMyOrders); // Ye line miss ho gayi thi

export default router;