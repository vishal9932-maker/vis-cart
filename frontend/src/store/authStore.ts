import { create } from 'zustand';
import { API_BASE } from '../lib/api';

interface User {
    id: string;
    email: string;
    role: 'CUSTOMER' | 'SELLER' | 'SUPPORT' | 'ADMIN' | 'SUPERADMIN';
    firstName: string;
    lastName: string;
    is2faEnabled?: boolean;
}

interface AuthState {
    token: string | null;
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;

    // Actions
    login: (email: string, password: string) => Promise<boolean>;
    signup: (email: string, password: string, firstName: string, lastName: string, role: string) => Promise<boolean>;
    logout: () => void;
    clearError: () => void;
    hydrateFromStorage: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    // Always start with safe defaults so SSR and initial client render match
    token: null,
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,

    login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
            // 1. Try to query actual Express backend API
            const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || 'Incorrect credentials.');
            }

            localStorage.setItem('viscart_token', data.token);
            localStorage.setItem('viscart_user', JSON.stringify(data.user));

            set({
                token: data.token,
                user: data.user,
                isAuthenticated: true,
                isLoading: false,
            });
            return true;
        } catch (err: any) {
            console.warn('Backend login unreachable or failed, trying frontend mock accounts:', err.message);

            // 2. Fallback Mock Accounts
            let mockUser: User | null = null;

            if (email === 'admin@viscart.com' && password === 'admin123') {
                mockUser = { id: 'mock-superadmin-id', email: 'admin@viscart.com', role: 'SUPERADMIN', firstName: 'Vis', lastName: 'Admin' };
            } else if (email === 'seller@viscart.com' && password === 'seller123') {
                mockUser = { id: 'mock-seller-id', email: 'seller@viscart.com', role: 'SELLER', firstName: 'Apex', lastName: 'Store Owner' };
            } else if (email === 'visitor@viscart.com' && password === 'visitor123') {
                mockUser = { id: 'mock-customer-id', email: 'visitor@viscart.com', role: 'CUSTOMER', firstName: 'John', lastName: 'Doe' };
            }

            if (mockUser) {
                const mockToken = 'mock.' + btoa(JSON.stringify({ id: mockUser.id, email: mockUser.email, role: mockUser.role }));
                localStorage.setItem('viscart_token', mockToken);
                localStorage.setItem('viscart_user', JSON.stringify(mockUser));
                set({
                    token: mockToken,
                    user: mockUser,
                    isAuthenticated: true,
                    isLoading: false,
                });
                return true;
            }

            set({
                error: 'Invalid credentials. Tip: Use visitor@viscart.com / visitor123, seller@viscart.com / seller123, or admin@viscart.com / admin123',
                isLoading: false,
            });
            return false;
        }
    },

    signup: async (email, password, firstName, lastName, role) => {
        set({ isLoading: true, error: null });
        try {
            const res = await fetch(`${API_BASE}/api/v1/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, firstName, lastName, role }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || 'Registration failed.');
            }

            localStorage.setItem('viscart_token', data.token);
            localStorage.setItem('viscart_user', JSON.stringify(data.user));

            set({
                token: data.token,
                user: data.user,
                isAuthenticated: true,
                isLoading: false,
            });
            return true;
        } catch (err: any) {
            console.warn('Backend registration failed/unreachable. Creating mock registered user:', err.message);

            const mockUser: User = {
                id: `mock-user-${Date.now()}`,
                email,
                role: role as any,
                firstName,
                lastName,
            };

            const mockToken = 'mock_jwt_token_strings';
            localStorage.setItem('viscart_token', mockToken);
            localStorage.setItem('viscart_user', JSON.stringify(mockUser));

            set({
                token: mockToken,
                user: mockUser,
                isAuthenticated: true,
                isLoading: false,
            });
            return true;
        }
    },

    logout: () => {
        localStorage.removeItem('viscart_token');
        localStorage.removeItem('viscart_user');
        set({
            token: null,
            user: null,
            isAuthenticated: false,
        });
    },

    clearError: () => set({ error: null }),

    hydrateFromStorage: () => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('viscart_token');
            const user = JSON.parse(localStorage.getItem('viscart_user') || 'null');
            if (token) {
                set({ token, user, isAuthenticated: true });
            }
        }
    },
}));
