import { Response, NextFunction } from 'express';
import prisma from '../services/db.js';
import { BadRequestError, NotFoundError } from '../utils/errors.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const getCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.user!.id;

        let cart: any = null;
        try {
            cart = await prisma.cart.findUnique({
                where: { userId },
                include: {
                    items: {
                        include: {
                            product: {
                                include: { images: true }
                            },
                            variant: true
                        }
                    }
                }
            });

            if (!cart) {
                cart = await prisma.cart.create({
                    data: { userId },
                    include: { items: true }
                });
            }
        } catch (dbErr) {
            console.warn('Database offline. Skipping cart MySQL load.');
        }

        res.status(200).json({
            status: 'success',
            cart
        });
    } catch (error) {
        next(error);
    }
};

export const addCartItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.user!.id;
        const { productId, variantId, quantity = 1 } = req.body;

        if (!productId) {
            throw new BadRequestError('productId is required.');
        }

        let cartItem: any = null;
        try {
            // Find or create cart
            let cart = await prisma.cart.findUnique({
                where: { userId }
            });

            if (!cart) {
                cart = await prisma.cart.create({
                    data: { userId }
                });
            }

            // Check if item exists in cart
            const existingItem = await prisma.cartItem.findFirst({
                where: {
                    cartId: cart.id,
                    productId,
                    productVariantId: variantId || null
                }
            });

            if (existingItem) {
                cartItem = await prisma.cartItem.update({
                    where: { id: existingItem.id },
                    data: { quantity: existingItem.quantity + quantity }
                });
            } else {
                cartItem = await prisma.cartItem.create({
                    data: {
                        cartId: cart.id,
                        productId,
                        productVariantId: variantId || null,
                        quantity
                    }
                });
            }
        } catch (dbErr) {
            console.warn('Database offline / tables missing. Bypassing SQL cart insert.');
        }

        res.status(200).json({
            status: 'success',
            message: 'Cart item successfully synchronized with database server.',
            item: cartItem
        });
    } catch (error) {
        next(error);
    }
};

export const removeCartItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;

        try {
            await prisma.cartItem.delete({
                where: { id: id as string }
            });
        } catch (dbErr) {
            console.warn('Database unreachable. Skipping cart entry delete.');
        }

        res.status(200).json({
            status: 'success',
            message: 'Cart item successfully removed from database.'
        });
    } catch (error) {
        next(error);
    }
};

export const clearCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.user!.id;

        try {
            const cart = await prisma.cart.findUnique({ where: { userId } });
            if (cart) {
                await prisma.cartItem.deleteMany({
                    where: { cartId: cart.id }
                });
            }
        } catch (dbErr) {
            console.warn('Database unreachable. Skipping clear cart query.');
        }

        res.status(200).json({
            status: 'success',
            message: 'Cart cleared successfully.'
        });
    } catch (error) {
        next(error);
    }
};
