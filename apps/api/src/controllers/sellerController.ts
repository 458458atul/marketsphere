import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { z } from 'zod';

const prisma = new PrismaClient();

const productSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  price: z.number().positive(),
});

export const createProduct = async (req: AuthRequest, res: Response) => {
  try {
    const parsedData = productSchema.safeParse(req.body);
    if (!parsedData.success) {
      return res.status(400).json({ error: 'Invalid input', details: parsedData.error });
    }

    const { title, description, price } = parsedData.data;
    const userId = req.user!.userId;

    // Check if user has a seller profile, if not create one
    let seller = await prisma.seller.findUnique({ where: { userId } });
    if (!seller) {
      seller = await prisma.seller.create({
        data: {
          userId,
          storeName: `Store_${userId.substring(0, 5)}`,
        },
      });
    }

    // Create Product and its Variant (SKU)
    const product = await prisma.product.create({
      data: {
        sellerId: seller.id,
        title,
        description,
        status: 'ACTIVE',
        variants: {
          create: {
            sku: `SKU_${Date.now()}`,
            price: price,
          },
        },
      },
    });

    res.status(201).json({ message: 'Product created successfully', product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllProducts = async (req: AuthRequest, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      include: { variants: true, seller: true },
    });
    res.status(200).json({ products });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};