import { Router } from 'express';
import { createProduct, getAllProducts } from '../controllers/sellerController';
import { protect, restrictTo } from '../middleware/authMiddleware';

const router = Router();

// Public route to view products
router.get('/', getAllProducts);

// Protected route: Only SELLER or ADMIN can create products
router.post('/', protect, restrictTo('SELLER', 'ADMIN'), createProduct);

export default router;