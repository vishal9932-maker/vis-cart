'use client';

import React, { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { ShieldCheck, UserCheck, Key, Lock, Mail, Users, AlertCircle } from 'lucide-react';

interface AuthProps {
    onNavigate: (page: string) => void;
}

export default function Auth({ onNavigate }: AuthProps) {
    const { login, signup, error, clearError, isLoading } = useAuthStore();
    const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

    // Login states
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [login2FA, setLogin2FA] = useState(false);
    const [totpCode, setTotpCode] = useState('');

    // Register states
    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [role, setRole] = useState<'CUSTOMER' | 'SELLER'>('CUSTOMER');

    const handleLoginSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();

        // Simulating 2FA code step if user requires 2FA (e.g. admin accounts)
        if (loginEmail.includes('admin') && !login2FA) {
            setLogin2FA(true);
            return;
        }

        const success = await login(loginEmail, loginPassword);
        if (success) {
            onNavigate('home');
        }
    };

    const handleRegisterSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();
        const success = await signup(regEmail, regPassword, firstName, lastName, role);
        if (success) {
            onNavigate('home');
        }
    };

    return (
        <div className="flex-1 w-full bg-zinc-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative">
            {/* Visual backgrounds */}
            <div className="absolute top-[20%] left-[20%] w-[40%] h-[40%] rounded-full bg-indigo-600/10 blur-[130px] pointer-events-none" />
            <div className="absolute bottom-[20%] right-[20%] w-[40%] h-[40%] rounded-full bg-pink-600/10 blur-[130px] pointer-events-none" />

            <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <h2 className="text-center text-4xl font-extrabold tracking-tight text-white">
                    <span className="text-gradient-purple-pink">VisCart</span> Gateway
                </h2>
                <p className="mt-2 text-center text-sm text-zinc-400">
                    Enter credentials or choose one of our quick-test accounts below.
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
                <div className="glass-panel py-8 px-6 sm:px-10 rounded-3xl border border-white/10 shadow-2xl">

                    {/* Tabs header */}
                    <div className="flex border-b border-white/10 mb-8 pb-1">
                        <button
                            onClick={() => { setActiveTab('login'); clearError(); }}
                            className={`flex-1 text-center pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'login'
                                ? 'border-pink-500 text-white'
                                : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                }`}
                        >
                            Sign In
                        </button>
                        <button
                            onClick={() => { setActiveTab('register'); clearError(); }}
                            className={`flex-1 text-center pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'register'
                                ? 'border-pink-500 text-white'
                                : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                }`}
                        >
                            Create Account
                        </button>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 text-xs flex items-start space-x-2">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {activeTab === 'login' ? (
                        <form onSubmit={handleLoginSubmit} className="space-y-5">
                            {!login2FA ? (
                                <>
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                                            Email address
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="email"
                                                required
                                                value={loginEmail}
                                                onChange={(e) => setLoginEmail(e.target.value)}
                                                className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm"
                                                placeholder="john@example.com"
                                            />
                                            <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                                            Password
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="password"
                                                required
                                                value={loginPassword}
                                                onChange={(e) => setLoginPassword(e.target.value)}
                                                className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm"
                                                placeholder="••••••••"
                                            />
                                            <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div>
                                    <div className="flex items-center space-x-2 mb-3 bg-violet-500/10 border border-violet-500/20 p-3 rounded-lg text-violet-400">
                                        <Key className="w-5 h-5" />
                                        <p className="text-xs font-medium">Two-Factor Auth is turned on for Admin Accounts. Enter simulated code code.</p>
                                    </div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                                        Enter OTP Code (Google Authenticator)
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        maxLength={6}
                                        value={totpCode}
                                        onChange={(e) => setTotpCode(e.target.value)}
                                        className="w-full glass-input rounded-xl py-3 text-center text-lg font-black tracking-widest"
                                        placeholder="123456"
                                    />
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-3.5 rounded-xl bg-gradient-pink-purple font-bold text-sm tracking-wide text-white hover:opacity-90 transition focus:outline-none flex items-center justify-center space-x-2"
                            >
                                <span>{isLoading ? 'Processing...' : login2FA ? 'Confirm Code' : 'Sign In'}</span>
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleRegisterSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">First Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        className="w-full glass-input rounded-xl py-2.5 px-4 text-sm"
                                        placeholder="John"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Last Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        className="w-full glass-input rounded-xl py-2.5 px-4 text-sm"
                                        placeholder="Doe"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Email address</label>
                                <input
                                    type="email"
                                    required
                                    value={regEmail}
                                    onChange={(e) => setRegEmail(e.target.value)}
                                    className="w-full glass-input rounded-xl py-2.5 px-4 text-sm"
                                    placeholder="john@example.com"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Password</label>
                                <input
                                    type="password"
                                    required
                                    value={regPassword}
                                    onChange={(e) => setRegPassword(e.target.value)}
                                    className="w-full glass-input rounded-xl py-2.5 px-4 text-sm"
                                    placeholder="••••••••"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Register User Role</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setRole('CUSTOMER')}
                                        className={`p-3.5 rounded-xl border flex items-center justify-center space-x-2 transition ${role === 'CUSTOMER'
                                            ? 'border-indigo-500 bg-indigo-500/10 text-white font-bold'
                                            : 'border-white/10 text-zinc-400 hover:text-zinc-200'
                                            }`}
                                    >
                                        <UserCheck className="w-4 h-4" />
                                        <span className="text-xs">Customer</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setRole('SELLER')}
                                        className={`p-3.5 rounded-xl border flex items-center justify-center space-x-2 transition ${role === 'SELLER'
                                            ? 'border-indigo-500 bg-indigo-500/10 text-white font-bold'
                                            : 'border-white/10 text-zinc-400 hover:text-zinc-200'
                                            }`}
                                    >
                                        <ShieldCheck className="w-4 h-4" />
                                        <span className="text-xs">Merchant/Seller</span>
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-3.5 rounded-xl bg-gradient-pink-purple font-bold text-sm tracking-wide text-white hover:opacity-90 transition mt-2 flex items-center justify-center"
                            >
                                <span>{isLoading ? 'Creating account...' : 'Create Account'}</span>
                            </button>
                        </form>
                    )}

                    {/* Quick Demo Test Information Grid */}
                    <div className="mt-8 pt-6 border-t border-white/5 space-y-4">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center space-x-1.5 justify-center">
                            <Users className="w-4 h-4 text-pink-500" />
                            <span>Developer Quick Test Accounts</span>
                        </h4>

                        <div className="grid grid-cols-3 gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setLoginEmail('visitor@viscart.com');
                                    setLoginPassword('visitor123');
                                    setActiveTab('login');
                                    setLogin2FA(false);
                                }}
                                className="p-2 border border-white/5 hover:border-violet-500/50 hover:bg-zinc-900 rounded-lg text-center transition cursor-pointer"
                            >
                                <p className="text-[10px] font-bold text-zinc-300">Customer</p>
                                <p className="text-[8px] text-zinc-500 truncate mt-0.5">visitor@viscart.com</p>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setLoginEmail('seller@viscart.com');
                                    setLoginPassword('seller123');
                                    setActiveTab('login');
                                    setLogin2FA(false);
                                }}
                                className="p-2 border border-white/5 hover:border-violet-500/50 hover:bg-zinc-955 rounded-lg text-center transition cursor-pointer"
                            >
                                <p className="text-[10px] font-bold text-zinc-300">Seller</p>
                                <p className="text-[8px] text-zinc-500 truncate mt-0.5">seller@viscart.com</p>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setLoginEmail('admin@viscart.com');
                                    setLoginPassword('admin123');
                                    setActiveTab('login');
                                    setLogin2FA(false);
                                }}
                                className="p-2 border border-white/5 hover:border-violet-500/50 hover:bg-zinc-900 rounded-lg text-center transition cursor-pointer"
                            >
                                <p className="text-[10px] font-bold text-zinc-300">Admin</p>
                                <p className="text-[8px] text-zinc-500 truncate mt-0.5">admin@viscart.com</p>
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
