import { Response, NextFunction } from 'express';
import prisma from '../services/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

const mockNotifications: Record<string, any[]> = {
  'default': [
    { id: 'notif-1', title: 'Order Dispatched', message: 'Your shipment for Sony XM5 has left the Warehouse Node.', type: 'ORDER', isRead: false, createdAt: new Date().toISOString() },
    { id: 'notif-2', title: 'Premium Coupon', message: 'Earned 10% cash discount coupon code: VISCART10', type: 'PROMO', isRead: false, createdAt: new Date().toISOString() },
    { id: 'notif-3', title: 'Welcome to VisCart', message: 'Thank you for joining VisCart! Start exploring premium electronics.', type: 'SYSTEM', isRead: true, createdAt: new Date(Date.now() - 86400000).toISOString() },
  ]
};

export const getNotifications = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    let notifications: any[] = [];

    try {
      notifications = await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 50
      });
    } catch (dbErr) {
      notifications = mockNotifications[userId] || mockNotifications['default'];
    }

    const unreadCount = notifications.filter(n => !n.isRead).length;

    res.status(200).json({ status: 'success', notifications, unreadCount });
  } catch (error) {
    next(error);
  }
};

export const markAllRead = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    try {
      await prisma.notification.updateMany({ where: { userId }, data: { isRead: true } });
    } catch (dbErr) {
      const notifs = mockNotifications[userId] || mockNotifications['default'];
      notifs.forEach(n => n.isRead = true);
    }
    res.status(200).json({ status: 'success', message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

export const markRead = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = req.params.id as string;
    try {
      await prisma.notification.update({ where: { id }, data: { isRead: true } });
    } catch (dbErr) {
      console.warn('Mark read DB unavailable');
    }
    res.status(200).json({ status: 'success', message: 'Notification marked as read' });
  } catch (error) {
    next(error);
  }
};

export const deleteNotification = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = req.params.id as string;
    try {
      await prisma.notification.delete({ where: { id } });
    } catch (dbErr) {
      console.warn('Notification delete DB unavailable');
    }
    res.status(200).json({ status: 'success', message: 'Notification deleted' });
  } catch (error) {
    next(error);
  }
};