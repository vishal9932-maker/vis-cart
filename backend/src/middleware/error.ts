import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors.js';
import logger from '../utils/logger.js';

export const errorHandler = (
    err: Error | AppError,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    logger.error(err.message, { stack: err.stack, path: req.path });

    // If operational error (our custom API errors)
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            status: err.status,
            message: err.message,
        });
        return;
    }

    // Handle Prisma parsing/validation errors
    if (err.name === 'PrismaClientKnownRequestError') {
        res.status(400).json({
            status: 'fail',
            message: 'Database operation failed. Invalid data input.',
            details: err.message,
        });
        return;
    }

    // Handle JWT errors
    if (err.name === 'JsonWebTokenError') {
        res.status(401).json({
            status: 'fail',
            message: 'Invalid auth token.',
        });
        return;
    }

    if (err.name === 'TokenExpiredError') {
        res.status(401).json({
            status: 'fail',
            message: 'Auth token has expired.',
        });
        return;
    }

    // Generic internal server error fallbacks
    res.status(500).json({
        status: 'error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error.',
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
};
