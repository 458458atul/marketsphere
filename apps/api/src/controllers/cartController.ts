import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

// Add item to cart
export const addToCart = async (req: AuthRequest, res: Response) => {
  try {
    const { variantId, quantity } = req.body;
    const userId = req.user!.userId;

    if (!variantId || !quantity) {
      return res.status(400).json({ error: 'variantId and quantity are required' });
    }

    let cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId } });
    }

    const existingItem = await prisma.cartItem.findFirst({
      where: { cartId: cart.id, variantId }
    });

    if (existingItem) {
      const updatedItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity }
      });
      return res.status(200).json({ message: 'Cart updated', item: updatedItem });
    }

    const newItem = await prisma.cartItem.create({
      data: { cartId: cart.id, variantId, quantity }
    });

    res.status(201).json({ message: 'Item added to cart', item: newItem });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get user cart
export const getCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            variant: {
              include: { product: true }
            }
          }
        }
      }
    });

    if (!cart) return res.status(200).json({ cart: { items: [] } });
    res.status(200).json({ cart });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
