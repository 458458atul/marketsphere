import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

// Create order (Checkout)
export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    // 1. Get user's cart with items
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            variant: true
          }
        }
      }
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // 2. Calculate total amount
    let totalAmount = 0;
    cart.items.forEach(item => {
      totalAmount += Number(item.variant.price) * item.quantity;
    });

    // 3. Create Order and OrderItems inside a Database Transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create Order
      const newOrder = await tx.order.create({
        data: {
          customerId: userId,
          totalAmount: totalAmount,
          status: 'PENDING', 
          items: {
            create: cart.items.map(item => ({
              variantId: item.variantId,
              quantity: item.quantity,
              price: item.variant.price
            }))
          }
        },
        include: { items: true }
      });

      // Clear the cart items
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      return newOrder;
    });

    res.status(201).json({ message: 'Order placed successfully', order });
  } catch (error) {
    console.error("ORDER ERROR:", error); // Ye line error pakadne ke liye hai
    res.status(500).json({ error: 'Failed to place order' });
  }
};

// Get user orders
export const getMyOrders = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const orders = await prisma.order.findMany({
      where: { customerId: userId },
      include: {
        items: {
          include: {
            variant: {
              include: { product: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({ orders });
  } catch (error) {
    console.error("FETCH ORDERS ERROR:", error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};