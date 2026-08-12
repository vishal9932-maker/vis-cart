import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Routes
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import storeRoutes from './routes/storeRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import supportRoutes from './routes/supportRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import locationRoutes from './routes/locationRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import userRoutes from './routes/userRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

// Middleware & services
import { errorHandler } from './middleware/error.js';
import { initSocket } from './socket.js';
import logger from './utils/logger.js';
import prisma from './services/db.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Global middleware
app.use(helmet());
app.use(cors({
    origin: '*', // Customize in production s.t. only frontend url is allowed
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Test route
app.get('/health', async (req, res) => {
    let dbStatus = 'disconnected';
    try {
        await prisma.$queryRaw`SELECT 1`;
        dbStatus = 'connected';
    } catch (err) {
        dbStatus = 'unreachable (running in fallback mock mode)';
    }

    res.status(200).json({
        status: 'healthy',
        timestamp: new Date(),
        service: 'VisCart Express API Gateway',
        databaseConnection: dbStatus
    });
});

// Mounting API Version 1 Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/stores', storeRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/support', supportRoutes);
app.use('/api/v1/carts', cartRoutes);
app.use('/api/v1/locations', locationRoutes);
app.use('/api/v1/wishlist', wishlistRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/notifications', notificationRoutes);

// 404 Route handler
app.use((req, res, next) => {
    res.status(404).json({
        status: 'fail',
        message: `API endpoint '${req.originalUrl}' not found on this server.`
    });
});

// Global Error Handler Middleware
app.use(errorHandler);

// Initialize Socket.io server
initSocket(server);

// Start listening
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    logger.info(`NovaCart server running on port ${PORT}`);
    logger.info(`API Health Endpoint: http://localhost:${PORT}/health`);
});
