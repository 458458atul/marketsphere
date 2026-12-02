import { Router } from 'express';
import { addReview, getProductReviews } from '../controllers/reviewController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// Public route: Anyone can see reviews for a product
router.get('/:productId', getProductReviews);

// Protected route: Only logged-in users can post a review
router.post('/', protect, addReview);

export default router;