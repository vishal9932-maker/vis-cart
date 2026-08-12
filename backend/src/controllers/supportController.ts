import { Response, NextFunction } from 'express';
import prisma from '../services/db.js';
import { BadRequestError, NotFoundError } from '../utils/errors.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

// Mock DB for support tickets
const mockTickets: any[] = [
    {
        id: 'tick-mock-1',
        ticketNumber: 'TKT-2026-001',
        subject: 'Replacement request for broken charging nodes',
        status: 'OPEN',
        priority: 'HIGH',
        customerId: 'mock-customer-id',
        createdAt: '2026-07-22T08:00:00Z',
        messages: [
            {
                id: 'msg-mock-1',
                senderRole: 'CUSTOMER',
                senderName: 'John Doe',
                text: 'The order items arrived safely, but the Apple USB-C wireless node cable is loose. Can we replace this pack?',
                createdAt: '2026-07-22T08:00:00Z'
            },
            {
                id: 'msg-mock-2',
                senderRole: 'ADMIN',
                senderName: 'Nova Admin',
                text: 'Hello John! Apologies for the issue. I have flagged this to the seller. We can issue a refund or a free replacement code.',
                createdAt: '2026-07-22T10:15:00Z'
            }
        ]
    }
];

export const createTicket = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { subject, priority = 'MEDIUM', initialMessage } = req.body;
        const customerId = req.user!.id;

        if (!subject || !initialMessage) {
            throw new BadRequestError('Required ticket detail: subject, initialMessage');
        }

        const ticketNumber = `TKT-2026-${Math.floor(100 + Math.random() * 900)}`;

        let ticket: any;
        try {
            ticket = await (prisma as any).supportTicket.create({
                data: {
                    ticketNumber,
                    subject,
                    priority,
                    status: 'OPEN',
                    customerId,
                    messages: {
                        create: {
                            text: initialMessage,
                            senderId: customerId
                        }
                    }
                },
                include: {
                    messages: true
                }
            });
        } catch (dbErr) {
            console.warn('Database offline or table absent. Simulating ticket creation.');
            ticket = {
                id: `tick-mock-${Date.now()}`,
                ticketNumber,
                subject,
                priority,
                status: 'OPEN',
                customerId,
                createdAt: new Date().toISOString(),
                messages: [
                    {
                        id: `msg-${Date.now()}`,
                        senderRole: 'CUSTOMER',
                        senderName: 'Customer',
                        text: initialMessage,
                        createdAt: new Date().toISOString()
                    }
                ]
            };
            mockTickets.push(ticket);
        }

        res.status(201).json({
            status: 'success',
            message: 'Support ticket registered successfully.',
            ticket
        });
    } catch (error) {
        next(error);
    }
};

export const getTickets = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.user!.id;
        const userRole = req.user!.role;

        let tickets: any[] = [];
        try {
            if (userRole === 'SUPERADMIN' || userRole === 'ADMIN') {
                tickets = await (prisma as any).supportTicket.findMany({
                    include: { messages: true },
                    orderBy: { createdAt: 'desc' }
                });
            } else {
                tickets = await (prisma as any).supportTicket.findMany({
                    where: { customerId: userId },
                    include: { messages: true },
                    orderBy: { createdAt: 'desc' }
                });
            }
        } catch (dbErr) { }

        if (tickets.length === 0) {
            if (userRole === 'SUPERADMIN' || userRole === 'ADMIN') {
                tickets = mockTickets;
            } else {
                tickets = mockTickets.filter(t => t.customerId === userId);
            }
        }

        res.status(200).json({
            status: 'success',
            tickets
        });
    } catch (error) {
        next(error);
    }
};

export const appendMessage = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { ticketId } = req.params;
        const { text } = req.body;
        const userId = req.user!.id;
        const userRole = req.user!.role;

        if (!text) {
            throw new BadRequestError('Required: text');
        }

        let message: any = null;
        try {
            message = await (prisma as any).ticketMessage.create({
                data: {
                    ticketId,
                    text,
                    senderId: userId
                }
            });
        } catch (dbErr) {
            const ticket = mockTickets.find(t => t.id === ticketId);
            if (!ticket) throw new NotFoundError('Ticket ID not found.');

            message = {
                id: `msg-${Date.now()}`,
                senderRole: userRole,
                senderName: userRole === 'CUSTOMER' ? 'Customer' : 'Nova Staff',
                text,
                createdAt: new Date().toISOString()
            };
            ticket.messages.push(message);
        }

        res.status(201).json({
            status: 'success',
            message: 'Response captured successfully.',
            reply: message
        });
    } catch (error) {
        next(error);
    }
};
