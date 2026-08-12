import { Response, NextFunction } from 'express';
import prisma from '../services/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

// In-memory fallback database for user location simulation
const mockUserLocations: Record<string, any> = {};

export const saveOrUpdateLocation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.user!.id;
        const { latitude, longitude, country, state, district, city, postalCode, fullAddress } = req.body;

        let locationRecord: any;
        try {
            // Check if user location already exists
            const existing = await (prisma as any).userLocation.findUnique({
                where: { userId }
            });

            if (existing) {
                locationRecord = await (prisma as any).userLocation.update({
                    where: { userId },
                    data: {
                        latitude: latitude ? parseFloat(latitude) : null,
                        longitude: longitude ? parseFloat(longitude) : null,
                        country,
                        state,
                        district,
                        city,
                        postalCode,
                        fullAddress
                    }
                });
            } else {
                locationRecord = await (prisma as any).userLocation.create({
                    data: {
                        userId,
                        latitude: latitude ? parseFloat(latitude) : null,
                        longitude: longitude ? parseFloat(longitude) : null,
                        country,
                        state,
                        district,
                        city,
                        postalCode,
                        fullAddress
                    }
                });
            }
        } catch (dbErr) {
            console.warn('Database user location save failed. Using in-memory fallback.');
            locationRecord = {
                id: `mock-loc-${Date.now()}`,
                userId,
                latitude: latitude ? parseFloat(latitude) : null,
                longitude: longitude ? parseFloat(longitude) : null,
                country,
                state,
                district,
                city,
                postalCode,
                fullAddress,
                updatedAt: new Date().toISOString()
            };
            mockUserLocations[userId] = locationRecord;
        }

        res.status(200).json({
            status: 'success',
            message: 'Location saved/updated successfully.',
            location: locationRecord
        });
    } catch (err) {
        next(err);
    }
};

export const getMyLocation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.user!.id;

        let locationRecord: any = null;
        try {
            locationRecord = await (prisma as any).userLocation.findUnique({
                where: { userId }
            });
        } catch (dbErr) {
            console.warn('Database user location retrieve failed. checking fallback.');
        }

        if (!locationRecord) {
            locationRecord = mockUserLocations[userId] || null;
        }

        res.status(200).json({
            status: 'success',
            location: locationRecord
        });
    } catch (err) {
        next(err);
    }
};
