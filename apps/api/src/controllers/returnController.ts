import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

// Customer requests a return
export const requestReturn = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId, reason } = req.body;
    const userId = req.user!.userId;

    if (!orderId || !reason) {
      return res.status(400).json({ error: 'Order ID and reason are required' });
    }

    // Check if order belongs to user
    const order = await prisma.order.findFirst({
      where: { id: orderId, customerId: userId }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found or does not belong to you' });
    }

    // Create Return Request
    const returnRequest = await prisma.return.create({
      data: {
        orderId,
        reason,
        status: 'REQUESTED'
      }
    });

    res.status(201).json({ message: 'Return requested successfully', returnRequest });
  } catch (error) {
    console.error("RETURN ERROR:", error);
    res.status(500).json({ error: 'Failed to request return' });
  }
};

// Admin approves return (Mocks refund)
export const approveReturn = async (req: AuthRequest, res: Response) => {
  try {
    const returnId = req.params.returnId as string;

    const updatedReturn = await prisma.return.update({
      where: { id: returnId },
      data: { status: 'APPROVED' }
    });

    res.status(200).json({ message: 'Return approved and refund initiated', updatedReturn });
  } catch (error) {
    res.status(500).json({ error: 'Failed to approve return' });
  }
};

// Admin: Get all return requests
export const getAllReturns = async (req: AuthRequest, res: Response) => {
  try {
    const returns = await prisma.return.findMany({
      include: {
        order: {
          include: {
            customer: { select: { email: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({ returns });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch returns' });
  }
};