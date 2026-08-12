'use client';

import React from 'react';
import { Package, Truck, CheckCircle2, Clock, MapPin } from 'lucide-react';

export default function OrderTracking({ order, onClose }: { order: any; onClose: () => void }) {
  const steps = [
    { label: 'Order Placed', date: order?.createdAt, icon: Package, completed: true },
    { label: 'Processing', date: order?.createdAt, icon: Clock, completed: order?.status !== 'PENDING' },
    { label: 'Shipped', date: null, icon: Truck, completed: order?.status === 'SHIPPED' || order?.status === 'DELIVERED' },
    { label: 'Delivered', date: null, icon: CheckCircle2, completed: order?.status === 'DELIVERED' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-wider">Track Order</h3>
          <button onClick={onClose} className="p-1 hover:bg-zinc-800 rounded transition">
            ✕
          </button>
        </div>

        <div className="text-center space-y-1">
          <p className="text-2xl font-bold text-white">#{order?.orderNumber?.slice(0, 12)}</p>
          <p className="text-xs text-zinc-400">
            {order?.items?.length || 0} item(s) · ₹{order?.totalAmount?.toLocaleString()}
          </p>
        </div>

        <div className="relative space-y-0">
          {steps.map((step, i) => (
            <div key={i} className="flex items-start gap-4 pb-6 last:pb-0 relative">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step.completed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-500'}`}>
                  <step.icon className="w-4 h-4" />
                </div>
                {i < steps.length - 1 && (
                  <div className={`w-0.5 h-full absolute top-8 left-4 ${step.completed ? 'bg-emerald-500/50' : 'bg-zinc-800'}`} />
                )}
              </div>
              <div className="pt-1.5">
                <p className={`text-sm font-bold ${step.completed ? 'text-white' : 'text-zinc-500'}`}>{step.label}</p>
                {step.date && <p className="text-xs text-zinc-500 mt-0.5">{new Date(step.date).toLocaleDateString()}</p>}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 p-3 bg-zinc-950 rounded-xl border border-zinc-800">
          <MapPin className="w-4 h-4 text-pink-400 shrink-0" />
          <p className="text-xs text-zinc-400">
            {order?.shippingAddress?.street}, {order?.shippingAddress?.city}, {order?.shippingAddress?.state}
          </p>
        </div>
      </div>
    </div>
  );
}
