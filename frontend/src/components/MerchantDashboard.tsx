'use client';
/**
 * MerchantDashboard.tsx
 * 
 * Redesigned as a thin wrapper that delegates to the new premium
 * VisCart SellerDashboard component. All logic, UI and routing
 * now lives inside the seller/ folder components.
 */
import SellerDashboard from './seller/SellerDashboard';

interface MerchantDashboardProps {
    onNavigate: (page: string) => void;
}

export default function MerchantDashboard({ onNavigate }: MerchantDashboardProps) {
    return <SellerDashboard onNavigate={onNavigate} />;
}
