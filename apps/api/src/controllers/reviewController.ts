import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

export const addReview = async (req: AuthRequest, res: Response) => {
  try {
    const { productId, rating, comment } = req.body;
    const userId = req.user!.userId;

    if (!productId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Valid productId and rating (1-5) are required' });
    }

    const review = await prisma.review.create({
      data: {
        userId,
        productId,
        rating,
        comment
      }
    });

    res.status(201).json({ message: 'Review added successfully', review });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add review' });
  }
};

export const getProductReviews = async (req: AuthRequest, res: Response) => {
  try {
    const productId = req.params.productId as string;
    const reviews = await prisma.review.findMany({
      where: { productId },
      include: { user: { select: { email: true } } }
    });

    res.status(200).json({ reviews });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
};