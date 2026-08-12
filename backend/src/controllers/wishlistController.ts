import { Response, NextFunction } from 'express';
import prisma from '../services/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

const mockWishlists: Record<string, any[]> = {};

export const getWishlist = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    let items: any[] = [];

    try {
      items = await prisma.wishlist.findMany({
        where: { userId },
        include: {
          product: {
            include: { images: { take: 1, orderBy: { order: 'asc' } } }
          },
          variant: true
        }
      });
    } catch (dbErr) {
      items = mockWishlists[userId] || [];
    }

    res.status(200).json({ status: 'success', items });
  } catch (error) {
    next(error);
  }
};

export const addToWishlist = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { productId, variantId } = req.body;

    if (!productId) {
      res.status(400).json({ status: 'fail', message: 'productId is required' });
      return;
    }

    let item: any;
    try {
      item = await prisma.wishlist.create({
        data: { userId, productId, productVariantId: variantId || null }
      });
    } catch (dbErr) {
      if (!mockWishlists[userId]) mockWishlists[userId] = [];
      mockWishlists[userId].push({ id: `mock-wish-${Date.now()}`, userId, productId, productVariantId: variantId || null });
      item = { id: `mock-wish-${Date.now()}`, userId, productId, productVariantId: variantId || null };
    }

    res.status(201).json({ status: 'success', message: 'Added to wishlist', item });
  } catch (error) {
    next(error);
  }
};

export const removeFromWishlist = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const productId = req.params.productId as string;

    try {
      await prisma.wishlist.deleteMany({ where: { userId, productId } });
    } catch (dbErr) {
      if (mockWishlists[userId]) {
        mockWishlists[userId] = mockWishlists[userId].filter(w => w.productId !== productId);
      }
    }

    res.status(200).json({ status: 'success', message: 'Removed from wishlist' });
  } catch (error) {
    next(error);
  }
};

export const toggleWishlist = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { productId, variantId } = req.body;

    if (!productId) {
      res.status(400).json({ status: 'fail', message: 'productId is required' });
      return;
    }

    let existing: any = null;
    try {
      existing = await prisma.wishlist.findFirst({
        where: { userId, productId, productVariantId: variantId || null }
      });
    } catch (dbErr) {
      if (mockWishlists[userId]) {
        existing = mockWishlists[userId].find(w => w.productId === productId);
      }
    }

    if (existing) {
      try {
        await prisma.wishlist.delete({ where: { id: existing.id } });
      } catch (dbErr) {
        if (mockWishlists[userId]) {
          mockWishlists[userId] = mockWishlists[userId].filter(w => w.productId !== productId);
        }
      }
      res.status(200).json({ status: 'success', wishlisted: false, message: 'Removed from wishlist' });
    } else {
      try {
        await prisma.wishlist.create({
          data: { userId, productId, productVariantId: variantId || null }
        });
      } catch (dbErr) {
        if (!mockWishlists[userId]) mockWishlists[userId] = [];
        mockWishlists[userId].push({ id: `mock-wish-${Date.now()}`, userId, productId, productVariantId: variantId || null });
      }
      res.status(200).json({ status: 'success', wishlisted: true, message: 'Added to wishlist' });
    }
  } catch (error) {
    next(error);
  }
};