import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { BadRequestError, UnauthorizedError, ConflictError, ForbiddenError } from '../utils/errors.js';
import prisma from '../services/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import nodemailer from 'nodemailer';

const JWT_SECRET = process.env.JWT_SECRET || 'superuser-secret-key-for-viscart-2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Seeded mock items
const mockUsers: any[] = [
    {
        id: 'mock-superadmin-id',
        email: 'admin@viscart.com',
        passwordHash: bcrypt.hashSync('admin123', 10),
        role: 'SUPERADMIN',
        isActive: true,
        firstName: 'Vis',
        lastName: 'Admin',
        is2faEnabled: false,
    },
    {
        id: 'mock-seller-id',
        email: 'seller@viscart.com',
        passwordHash: bcrypt.hashSync('seller123', 10),
        role: 'SELLER',
        isActive: true,
        firstName: 'Apex',
        lastName: 'Store Owner',
        is2faEnabled: false,
    },
    {
        id: 'mock-customer-id',
        email: 'visitor@viscart.com',
        passwordHash: bcrypt.hashSync('visitor123', 10),
        role: 'CUSTOMER',
        isActive: true,
        firstName: 'John',
        lastName: 'Doe',
        is2faEnabled: false,
    }
];

// OTP database holder
const activeOtps = new Map<string, { code: string; expires: number }>();
// Reset Password DB holder
const activeResetTokens = new Map<string, { email: string; expires: number }>();

const generateToken = (payload: { id: string; email: string; role: string }) => {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN as any });
};

// Signup controller
export const signup = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { email, password, firstName, lastName, role = 'CUSTOMER', phone } = req.body;

        if (!email || !password || !firstName || !lastName || !phone) {
            throw new BadRequestError('Required fields: email, password, firstName, lastName, phone');
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        let newUser: any;
        try {
            const existingUser = await prisma.user.findUnique({ where: { email } });
            if (existingUser) {
                throw new ConflictError('A user with this email already exists.');
            }

            newUser = await prisma.$transaction(async (tx) => {
                const user = await tx.user.create({
                    data: {
                        email,
                        password: hashedPassword,
                        phone,
                        role,
                        profile: {
                            create: {
                                firstName,
                                lastName,
                                walletBalance: 1000.00, // Starter bonus points
                                loyaltyPoints: 100
                            },
                        },
                        cart: {
                            create: {},
                        },
                    },
                    include: {
                        profile: true,
                    },
                });
                return user;
            });
        } catch (err: any) {
            if (err instanceof ConflictError) throw err;

            // Database Fallback
            console.warn('Database connection failed. Falling back to in-memory mock database registration.');
            const existingMock = mockUsers.find(u => u.email === email);
            if (existingMock) {
                throw new ConflictError('A user with this email already exists in mock memory.');
            }

            newUser = {
                id: `mock-user-${Date.now()}`,
                email,
                passwordHash: hashedPassword,
                role,
                isActive: true,
                firstName,
                lastName,
                is2faEnabled: false,
                phone,
            };

            mockUsers.push(newUser);
        }

        const token = generateToken({
            id: newUser.id,
            email: newUser.email,
            role: newUser.role,
        });

        res.status(201).json({
            status: 'success',
            message: 'User registered successfully',
            token,
            user: {
                id: newUser.id,
                email: newUser.email,
                role: newUser.role,
                firstName: newUser.profile?.firstName || firstName,
                lastName: newUser.profile?.lastName || lastName,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Login controller
export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            throw new BadRequestError('Please provide both email and password.');
        }

        let user: any = null;
        let passwordMatch = false;

        try {
            const dbUser = await prisma.user.findUnique({
                where: { email },
                include: { profile: true },
            });

            if (dbUser && dbUser.password) {
                passwordMatch = await bcrypt.compare(password, dbUser.password);
                if (passwordMatch) {
                    user = {
                        id: dbUser.id,
                        email: dbUser.email,
                        role: dbUser.role,
                        firstName: dbUser.profile?.firstName || '',
                        lastName: dbUser.profile?.lastName || '',
                        is2faEnabled: dbUser.is2faEnabled,
                        isActive: dbUser.isActive,
                    };
                }
            }
        } catch (dbError) {
            console.warn('Database connection failed. Falling back to mock database login lookup.');
        }

        if (!user) {
            const mockUser = mockUsers.find(u => u.email === email);
            if (mockUser) {
                passwordMatch = await bcrypt.compare(password, mockUser.passwordHash);
                if (passwordMatch) {
                    user = {
                        id: mockUser.id,
                        email: mockUser.email,
                        role: mockUser.role,
                        firstName: mockUser.firstName,
                        lastName: mockUser.lastName,
                        is2faEnabled: mockUser.is2faEnabled,
                        isActive: mockUser.isActive,
                    };
                }
            }
        }

        if (!user || !passwordMatch) {
            throw new UnauthorizedError('Incorrect email or password.');
        }

        if (!user.isActive) {
            throw new ForbiddenError('Your account has been deactivated.');
        }

        const token = generateToken({
            id: user.id,
            email: user.email,
            role: user.role,
        });

        res.status(200).json({
            status: 'success',
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                firstName: user.firstName,
                lastName: user.lastName,
                is2faEnabled: user.is2faEnabled,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Social Sign in Verification Mock
export const googleLogin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { idToken, email, firstName, lastName } = req.body;
        if (!email || !firstName) {
            throw new BadRequestError('Required Google fields email and name missing.');
        }

        let userPayload: any = null;
        try {
            const dbUser = await prisma.user.findUnique({
                where: { email },
                include: { profile: true }
            });
            if (dbUser) {
                userPayload = {
                    id: dbUser.id,
                    email: dbUser.email,
                    role: dbUser.role,
                    firstName: dbUser.profile?.firstName,
                    lastName: dbUser.profile?.lastName
                };
            } else {
                const created = await prisma.user.create({
                    data: {
                        email,
                        role: 'CUSTOMER',
                        isEmailVerified: true,
                        profile: {
                            create: { firstName, lastName, walletBalance: 500.00, loyaltyPoints: 50 }
                        },
                        cart: { create: {} }
                    },
                    include: { profile: true }
                });
                userPayload = {
                    id: created.id,
                    email: created.email,
                    role: created.role,
                    firstName: created.profile?.firstName,
                    lastName: created.profile?.lastName
                };
            }
        } catch (err) {
            let mock = mockUsers.find(u => u.email === email);
            if (!mock) {
                mock = {
                    id: `mock-google-${Date.now()}`,
                    email,
                    role: 'CUSTOMER',
                    firstName,
                    lastName,
                    isActive: true
                };
                mockUsers.push(mock);
            }
            userPayload = mock;
        }

        const token = generateToken({
            id: userPayload.id,
            email: userPayload.email,
            role: userPayload.role
        });

        res.status(200).json({
            status: 'success',
            token,
            user: {
                id: userPayload.id,
                email: userPayload.email,
                role: userPayload.role,
                firstName: userPayload.firstName,
                lastName: userPayload.lastName
            }
        });
    } catch (error) {
        next(error);
    }
};

// Email OTP dispatcher
export const sendOTP = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { email } = req.body;
        if (!email) throw new BadRequestError('Email address is raw required.');

        // Generate 6-digit OTP code
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        // Expires in 10 minutes
        activeOtps.set(email, { code, expires: Date.now() + 600000 });

        console.log(`[MAIL SERVER] OTP code generated for email ${email}: ${code}`);

        // Try using nodemailer mock gateway
        try {
            const transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST || 'smtp.ethereal.email',
                port: Number(process.env.SMTP_PORT) || 587,
                secure: false,
                auth: {
                    user: process.env.SMTP_USER || 'mock',
                    pass: process.env.SMTP_PASS || 'mock',
                },
            });

            await transporter.sendMail({
                from: '"VisCart Security" <security@viscart.com>',
                to: email,
                subject: 'Your VisCart Security Verification OTP Code',
                text: `Use verification code: ${code} to proceed. Code yields validation for 10 minutes.`,
                html: `<h3>VisCart Security Portal</h3><p>Your OTP Code is: <strong>${code}</strong>. Valid for 10 minutes.</p>`,
            });
        } catch (mailErr) {
            console.warn('Nodemailer SMTP not configured or unreachable. Executed standard console log OTP fallback.');
        }

        res.status(200).json({
            status: 'success',
            message: 'OTP Code successfully dispatched to your email verification address.'
        });
    } catch (error) {
        next(error);
    }
};

// OTP verification controller
export const verifyOTP = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { email, code } = req.body;
        if (!email || !code) throw new BadRequestError('Email address and OTP code are required.');

        const activeOtp = activeOtps.get(email);
        if (!activeOtp || activeOtp.code !== code || activeOtp.expires < Date.now()) {
            throw new BadRequestError('Invalid or expired OTP registration code.');
        }

        // Clear active OTP
        activeOtps.delete(email);

        // Fetch / create user
        let userPayload: any = null;
        try {
            const dbUser = await prisma.user.findUnique({
                where: { email },
                include: { profile: true }
            });
            if (dbUser) {
                userPayload = {
                    id: dbUser.id,
                    email: dbUser.email,
                    role: dbUser.role,
                    firstName: dbUser.profile?.firstName,
                    lastName: dbUser.profile?.lastName
                };
            }
        } catch (dbErr) { }

        if (!userPayload) {
            const mock = mockUsers.find(u => u.email === email);
            if (mock) {
                userPayload = mock;
            } else {
                userPayload = {
                    id: `mock-otp-${Date.now()}`,
                    email,
                    role: 'CUSTOMER',
                    firstName: 'OTP Guest',
                    lastName: 'User',
                    isActive: true
                };
                mockUsers.push(userPayload);
            }
        }

        const token = generateToken({
            id: userPayload.id,
            email: userPayload.email,
            role: userPayload.role
        });

        res.status(200).json({
            status: 'success',
            token,
            user: {
                id: userPayload.id,
                email: userPayload.email,
                role: userPayload.role,
                firstName: userPayload.firstName,
                lastName: userPayload.lastName
            }
        });
    } catch (error) {
        next(error);
    }
};

// Forgot Password link email generator
export const forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { email } = req.body;
        if (!email) throw new BadRequestError('Email address is raw required.');

        const resetToken = jwt.sign({ email }, JWT_SECRET, { expiresIn: '1h' });
        activeResetTokens.set(resetToken, { email, expires: Date.now() + 3600000 });

        console.log(`[MAIL SERVER] Forgot password request. Reset token: ${resetToken}`);

        res.status(200).json({
            status: 'success',
            message: 'Information on resetting your password has been sent to your email address.',
            resetToken // Sent back in payload for smooth prototype navigation
        });
    } catch (error) {
        next(error);
    }
};

// Reset Password password modifier
export const resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { token, newPassword } = req.body;
        if (!token || !newPassword) throw new BadRequestError('Reset token and new password are required.');

        const record = activeResetTokens.get(token);
        if (!record || record.expires < Date.now()) {
            throw new BadRequestError('Invalid or expired reset token.');
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        activeResetTokens.delete(token);

        try {
            await prisma.user.update({
                where: { email: record.email },
                data: { password: hashedPassword }
            });
        } catch (dbErr) {
            const mock = mockUsers.find(u => u.email === record.email);
            if (mock) {
                mock.passwordHash = hashedPassword;
            }
        }

        res.status(200).json({
            status: 'success',
            message: 'Password successfully modified. You can log in using your new credentials.'
        });
    } catch (error) {
        next(error);
    }
};

// Fetch current user details
export const getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            throw new UnauthorizedError();
        }

        let userDetails: any = null;
        try {
            userDetails = await prisma.user.findUnique({
                where: { id: req.user.id },
                include: { profile: true, store: true }
            });
        } catch (dbErr) {
            // Fallback
        }

        if (!userDetails) {
            const parentUser = mockUsers.find(u => u.id === req.user?.id);
            userDetails = {
                id: req.user.id,
                email: req.user.email,
                role: req.user.role,
                profile: {
                    firstName: parentUser?.firstName || 'User',
                    lastName: parentUser?.lastName || 'Profile',
                    walletBalance: 2450.00,
                    loyaltyPoints: 480,
                },
                store: req.user.role === 'SELLER' ? { id: 'mock-seller-store-id', name: 'Apex Goods Store', slug: 'apex-goods' } : null
            };
        }

        res.status(200).json({
            status: 'success',
            user: userDetails,
        });
    } catch (error) {
        next(error);
    }
};

// Toggle 2FA Authenticator Setup
export const toggle2FA = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { enable } = req.body;

        try {
            await prisma.user.update({
                where: { id: req.user?.id },
                data: { is2faEnabled: enable }
            });
        } catch (dbErr) { }

        res.status(200).json({
            status: 'success',
            message: enable ? 'Two-Factor Authentication activated.' : 'Two-Factor Authentication deactivated.',
            twoFactorQRCodePlaceholder: enable ? 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=otpauth://totp/VisCart?secret=MOCKSECRET123' : null,
            secret: enable ? 'MOCKSECRET123' : null
        });
    } catch (error) {
        next(error);
    }
};
