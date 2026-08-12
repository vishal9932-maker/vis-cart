import { Response, NextFunction } from 'express';
import prisma from '../services/db.js';
import { BadRequestError, NotFoundError } from '../utils/errors.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

// Mock in-memory orders database fallback
const mockOrders: any[] = [
    {
        id: 'ord-mock-1',
        orderNumber: 'NC-2026-9812903',
        customerId: 'mock-customer-id',
        storeId: 'mock-seller-store-id',
        status: 'DELIVERED',
        paymentStatus: 'PAID',
        paymentMethod: 'STRIPE',
        subtotal: 139900.00,
        taxAmount: 25182.00,
        shippingAmount: 250.00,
        discountAmount: 1000.00,
        totalAmount: 164332.00,
        shippingAddress: {
            firstName: 'John',
            lastName: 'Doe',
            street: '12, Crescent Heights Road',
            city: 'Chennai',
            state: 'Tamil Nadu',
            postalCode: '600001',
            country: 'India'
        },
        items: [
            {
                id: 'ord-item-1',
                productId: 'prod-iphone15',
                name: 'iPhone 15 Pro Max (Titanium)',
                sku: 'IPH15PM-TIT-256',
                price: 139900.00,
                quantity: 1
            }
        ],
        trackingNumber: 'TRK-98129-APEX',
        carrier: 'DHL Express',
        createdAt: '2026-07-18T12:00:00Z'
    }
];

export const createOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { items, shippingAddress, billingAddress, paymentMethod = 'STRIPE', couponCode } = req.body;
        const customerId = req.user!.id;

        if (!items || items.length === 0 || !shippingAddress) {
            throw new BadRequestError('Required checkout detail: items, shippingAddress');
        }

        const orderNumber = `NC-2026-${Math.floor(1000000 + Math.random() * 9000000)}`;
        const mockOrderStoreId = items[0].storeId || 'mock-seller-store-id';

        // Sum calculation
        let subtotal = 0;
        const orderItems = items.map((item: any) => {
            subtotal += parseFloat(item.price) * item.quantity;
            return {
                productId: item.productId || 'prod-iphone15',
                productVariantId: item.variantId || null,
                name: item.name,
                sku: item.sku || `SKU-${Math.floor(100000 + Math.random() * 900000)}`,
                price: parseFloat(item.price),
                quantity: item.quantity
            };
        });

        const taxAmount = parseFloat((subtotal * 0.18).toFixed(2)); // 18% GST standard e-comm
        const shippingAmount = subtotal > 1500 ? 0.00 : 150.00;
        const discountAmount = couponCode ? 500.00 : 0.00; // Mock coupon deduction
        const totalAmount = subtotal + taxAmount + shippingAmount - discountAmount;

        let order: any;
        try {
            order = await prisma.order.create({
                data: {
                    orderNumber,
                    customerId,
                    storeId: mockOrderStoreId,
                    subtotal,
                    taxAmount,
                    shippingAmount,
                    discountAmount,
                    totalAmount,
                    paymentMethod,
                    paymentStatus: 'PAID', // Simulating successful immediate payment auth
                    status: 'PROCESSING',
                    shippingAddress,
                    billingAddress: billingAddress || shippingAddress,
                    items: {
                        create: orderItems
                    },
                    payments: {
                        create: {
                            paymentId: `pay_gateway_${Math.floor(1000000 + Math.random() * 9000000)}`,
                            amount: totalAmount,
                            gateway: paymentMethod,
                            status: 'PAID'
                        }
                    }
                },
                include: {
                    items: true
                }
            });
        } catch (err) {
            console.warn('Database createOrder failed. Simulating transaction creation.');
            order = {
                id: `mock-order-${Date.now()}`,
                orderNumber,
                customerId,
                storeId: mockOrderStoreId,
                status: 'PROCESSING',
                paymentStatus: 'PAID',
                paymentMethod,
                subtotal,
                taxAmount,
                shippingAmount,
                discountAmount,
                totalAmount,
                shippingAddress,
                billingAddress: billingAddress || shippingAddress,
                items: orderItems,
                trackingNumber: `TRK-${Math.floor(100000 + Math.random() * 900000)}`,
                carrier: 'Standard Express',
                createdAt: new Date().toISOString()
            };
            mockOrders.push(order);
        }

        res.status(201).json({
            status: 'success',
            message: 'Order created and paid successfully',
            order
        });

    } catch (error) {
        next(error);
    }
};

export const getOrderHistory = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const customerId = req.user!.id;
        let orders: any[] = [];

        try {
            orders = await prisma.order.findMany({
                where: { customerId },
                include: {
                    items: true,
                    store: { select: { name: true } }
                },
                orderBy: { createdAt: 'desc' }
            });
        } catch (err) {
            // DB connection failed, fallback
        }

        if (orders.length === 0) {
            orders = mockOrders.filter(o => o.customerId === customerId);
        }

        res.status(200).json({
            status: 'success',
            orders
        });
    } catch (error) {
        next(error);
    }
};

export const getOrderById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;
        let order: any = null;

        try {
            order = await prisma.order.findUnique({
                where: { id: id as string },
                include: {
                    items: true,
                    payments: true
                }
            });
        } catch (err) {
            // failover
        }

        if (!order) {
            order = mockOrders.find(o => o.id === id);
        }

        if (!order) {
            throw new NotFoundError('Order not found.');
        }

        res.status(200).json({
            status: 'success',
            order
        });
    } catch (error) {
        next(error);
    }
};

export const validateCoupon = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { code } = req.body;
        if (!code) {
            throw new BadRequestError('Coupon code is required.');
        }

        // Mock validations for dynamic coupon formats
        const coupons: Record<string, { discount: number; type: 'fixed' | 'percent' }> = {
            'VISCART500': { discount: 500.00, type: 'fixed' },
            'FESTIVE20': { discount: 20, type: 'percent' },
            'WELCOME100': { discount: 100.00, type: 'fixed' }
        };

        const coupon = coupons[code.toUpperCase()];
        if (!coupon) {
            throw new BadRequestError('Invalid coupon code sequence.');
        }

        res.status(200).json({
            status: 'success',
            valid: true,
            discount: coupon.discount,
            type: coupon.type,
            message: `Coupon code '${code.toUpperCase()}' applied successfully.`
        });
    } catch (error) {
        next(error);
    }
};

