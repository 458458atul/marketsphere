import { Router } from 'express';
import { createPaymentIntent, stripeWebhook } from '../controllers/paymentController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

/**
 * @swagger
 * /api/payments/create-intent:
 *   post:
 *     summary: Create a payment intent (Stripe Sandbox)
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *     responses:
 *       200:
 *         description: Payment intent created
 */
router.post('/create-intent', protect, createPaymentIntent);

/**
 * @swagger
 * /api/payments/webhook:
 *   post:
 *     summary: Stripe Webhook for payment status
 *     tags: [Payments]
 *     responses:
 *       200:
 *         description: Webhook received
 */
router.post('/webhook', stripeWebhook);

export default router;