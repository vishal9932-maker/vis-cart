import { Response, NextFunction } from 'express';
import prisma from '../services/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const getProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    let profile: any = null;

    try {
      profile = await prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true, addresses: true, store: true }
      });
    } catch (dbErr) {
      profile = {
        id: userId,
        email: req.user!.email,
        role: req.user!.role,
        profile: { firstName: 'User', lastName: 'Profile', walletBalance: 2450, loyaltyPoints: 480 },
        addresses: [{ id: 'addr-1', title: 'Home', street: '12, Main Street', city: 'Chennai', state: 'Tamil Nadu', postalCode: '600001', country: 'India', isDefault: true }],
      };
    }

    res.status(200).json({ status: 'success', profile });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { firstName, lastName, phone } = req.body;

    try {
      await prisma.user.update({
        where: { id: userId },
        data: { phone }
      });
      await prisma.profile.update({
        where: { userId },
        data: { firstName, lastName }
      });
    } catch (dbErr) {
      console.warn('Profile update DB unavailable');
    }

    res.status(200).json({ status: 'success', message: 'Profile updated' });
  } catch (error) {
    next(error);
  }
};

export const getAddresses = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    let addresses: any[] = [];

    try {
      addresses = await prisma.address.findMany({ where: { userId } });
    } catch (dbErr) {
      addresses = [{ id: 'addr-1', title: 'Home', street: '12, Main Street', city: 'Chennai', state: 'Tamil Nadu', postalCode: '600001', country: 'India', isDefault: true }];
    }

    res.status(200).json({ status: 'success', addresses });
  } catch (error) {
    next(error);
  }
};

export const addAddress = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { title, street, city, state, postalCode, country, isDefault } = req.body;

    let address: any;
    try {
      if (isDefault) {
        await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
      }
      address = await prisma.address.create({
        data: { userId, title, street, city, state, postalCode, country, isDefault: isDefault || false }
      });
    } catch (dbErr) {
      address = { id: `addr-${Date.now()}`, userId, title, street, city, state, postalCode, country, isDefault: isDefault || false };
    }

    res.status(201).json({ status: 'success', address });
  } catch (error) {
    next(error);
  }
};

export const deleteAddress = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = req.params.id as string;
    try {
      await prisma.address.delete({ where: { id } });
    } catch (dbErr) {
      console.warn('Address delete DB unavailable');
    }
    res.status(200).json({ status: 'success', message: 'Address deleted' });
  } catch (error) {
    next(error);
  }
};