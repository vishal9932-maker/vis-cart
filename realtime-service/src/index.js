const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { createClient } = require('redis');
const cron = require('node-cron');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    },
    transports: ['websocket', 'polling'],
    pingTimeout: 60000,
    pingInterval: 25000,
});

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// Redis client for pub/sub
const redisSubscriber = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
const redisPublisher = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });

// Connected users map
const connectedUsers = new Map();
const userSockets = new Map();

async function initRedis() {
    await redisSubscriber.connect();
    await redisPublisher.connect();

    // Subscribe to order updates
    await redisSubscriber.subscribe('order:updates', (message) => {
        const data = JSON.parse(message);
        io.to(`user:${data.userId}`).emit('order:updated', data);
        if (data.storeId) {
            io.to(`store:${data.storeId}`).emit('order:updated', data);
        }
    });

    // Subscribe to notifications
    await redisSubscriber.subscribe('notification:new', (message) => {
        const data = JSON.parse(message);
        io.to(`user:${data.userId}`).emit('notification:new', data);
    });

    console.log('Redis connected and subscribed');
}

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    // Authenticate and join user room
    socket.on('auth', (data) => {
        const { userId, role } = data;
        socket.userId = userId;
        socket.role = role || 'CUSTOMER';

        socket.join(`user:${userId}`);
        if (role === 'SELLER' && data.storeId) {
            socket.join(`store:${data.storeId}`);
        }

        connectedUsers.set(userId, { socketId: socket.id, role });
        if (!userSockets.has(userId)) {
            userSockets.set(userId, new Set());
        }
        userSockets.get(userId).add(socket.id);

        io.emit('user:online', { userId, online: true });
        console.log(`[Socket] User ${userId} authenticated as ${role}`);
    });

    // Join store room for merchant notifications
    socket.on('join:store', (storeId) => {
        socket.join(`store:${storeId}`);
        console.log(`[Socket] ${socket.id} joined store room: ${storeId}`);
    });

    // Real-time chat message
    socket.on('chat:message', (data) => {
        const { to, message, sender } = data;
        io.to(`user:${to}`).emit('chat:message', {
            from: socket.userId,
            sender,
            message,
            timestamp: new Date(),
        });
    });

    // Live delivery tracking updates
    socket.on('delivery:update', (data) => {
        const { orderId, status, location, estimatedTime } = data;
        io.to(`order:${orderId}`).emit('delivery:tracking', {
            orderId,
            status,
            location,
            estimatedTime,
            timestamp: new Date(),
        });
    });

    // Typing indicator
    socket.on('chat:typing', (data) => {
        const { to, isTyping } = data;
        io.to(`user:${to}`).emit('chat:typing', {
            from: socket.userId,
            isTyping,
        });
    });

    // Disconnect
    socket.on('disconnect', () => {
        console.log(`[Socket] Disconnected: ${socket.id}`);
        if (socket.userId) {
            const sockets = userSockets.get(socket.userId);
            if (sockets) {
                sockets.delete(socket.id);
                if (sockets.size === 0) {
                    userSockets.delete(socket.userId);
                    connectedUsers.delete(socket.userId);
                    io.emit('user:offline', { userId: socket.userId });
                }
            }
        }
    });
});

// REST endpoints for notifications
app.post('/api/notifications/send', async (req, res) => {
    const { userId, title, message, type } = req.body;
    const notification = { userId, title, message, type, timestamp: new Date() };
    await redisPublisher.publish('notification:new', JSON.stringify(notification));
    io.to(`user:${userId}`).emit('notification:new', notification);
    res.json({ status: 'success' });
});

app.post('/api/delivery/track', (req, res) => {
    const { orderId, status, location, estimatedTime, userId } = req.body;
    io.to(`order:${orderId}`).emit('delivery:tracking', { orderId, status, location, estimatedTime });
    if (userId) {
        io.to(`user:${userId}`).emit('delivery:tracking', { orderId, status, location, estimatedTime });
    }
    res.json({ status: 'success' });
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'NovaCart Realtime Service',
        connections: connectedUsers.size,
        uptime: process.uptime(),
    });
});

// Scheduled task: check for stale connections
cron.schedule('*/5 * * * *', () => {
    console.log(`[Cron] Active connections: ${connectedUsers.size}`);
});

async function start() {
    await initRedis();
    server.listen(PORT, () => {
        console.log(`NovaCart Realtime Service running on port ${PORT}`);
    });
}

start();
