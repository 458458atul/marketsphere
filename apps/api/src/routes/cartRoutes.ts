import { Router } from 'express';
import { addToCart, getCart } from '../controllers/cartController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.use(protect); // Sabhi cart routes protected hain (login zaroori hai)

router.post('/', addToCart);
router.get('/', getCart);

export default router;