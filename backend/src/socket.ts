import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import logger from './utils/logger.js';

let io: Server | null = null;

export const initSocket = (server: HttpServer): Server => {
    io = new Server(server, {
        cors: {
            origin: '*', // In production, limit to frontend URL
            methods: ['GET', 'POST'],
        },
    });

    io.on('connection', (socket: Socket) => {
        logger.info(`Socket connected: ${socket.id}`);

        // Join room based on User ID for targeted notifications
        socket.on('join_user_room', (userId: string) => {
            socket.join(userId);
            logger.info(`Socket ${socket.id} joined personal room: ${userId}`);
        });

        // Join room based on Store ID for merchant order/message alerts
        socket.on('join_store_room', (storeId: string) => {
            socket.join(storeId);
            logger.info(`Socket ${socket.id} joined store room: ${storeId}`);
        });

        // Real-time chat messaging between customer and merchant
        socket.on('send_message', (data: { senderId: string; receiverId: string; text: string }) => {
            if (io) {
                // Emit to receiver's room
                io.to(data.receiverId).emit('receive_message', data);
                logger.info(`Chat message routing from ${data.senderId} to ${data.receiverId}`);
            }
        });

        socket.on('disconnect', () => {
            logger.info(`Socket disconnected: ${socket.id}`);
        });
    });

    return io;
};

export const getIO = (): Server => {
    if (!io) {
        throw new Error('Socket.io has not been initialized yet!');
    }
    return io;
};

export const sendNotification = (userId: string, type: string, payload: any) => {
    if (io) {
        io.to(userId).emit('notification', { type, payload, timestamp: new Date() });
        logger.info(`Real-time notification sent to user ${userId}: ${type}`);
    }
};
