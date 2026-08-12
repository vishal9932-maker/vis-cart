'use client';

import React, { useState } from 'react';
import { Store, Upload, CheckCircle2, AlertCircle } from 'lucide-react';

export default function SellerStoreSetup({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', description: '', email: '', phone: '' });

  const handleSubmit = async () => {
    setStep(3);
    setTimeout(() => onComplete(), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-8">
        <Store className="w-8 h-8 text-violet-400" />
        <div>
          <h2 className="text-xl font-bold text-white">Seller Registration</h2>
          <p className="text-xs text-zinc-400">Set up your store on NovaCart</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= s ? 'bg-violet-600 text-white' : 'bg-zinc-800 text-zinc-500'}`}>
              {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
            </div>
            {s < 3 && <div className={`flex-1 h-0.5 ${step > s ? 'bg-violet-600' : 'bg-zinc-800'}`} />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="text-xs text-zinc-400 font-bold block mb-1">Store Name</label>
            <input className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-sm text-white" placeholder="My Premium Store" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-zinc-400 font-bold block mb-1">Description</label>
            <textarea className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-sm text-white h-24" placeholder="What do you sell?" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <button onClick={() => setStep(2)} className="w-full py-3 bg-gradient-to-r from-violet-600 to-pink-600 text-white font-bold rounded-xl text-sm">Continue</button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="text-xs text-zinc-400 font-bold block mb-1">Email</label>
            <input className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-sm text-white" placeholder="store@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-zinc-400 font-bold block mb-1">Phone</label>
            <input className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-sm text-white" placeholder="+91 98765 43210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="border-2 border-dashed border-zinc-800 rounded-xl p-8 text-center cursor-pointer hover:border-violet-500/50 transition">
            <Upload className="w-8 h-8 text-zinc-500 mx-auto mb-2" />
            <p className="text-xs text-zinc-400">Upload KYC Documents</p>
            <p className="text-[10px] text-zinc-600">PAN, Aadhaar, GST (optional)</p>
          </div>
          <button onClick={handleSubmit} className="w-full py-3 bg-gradient-to-r from-violet-600 to-pink-600 text-white font-bold rounded-xl text-sm">Submit for Verification</button>
        </div>
      )}

      {step === 3 && (
        <div className="text-center py-12 space-y-4">
          <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <h3 className="text-lg font-bold text-white">Application Submitted!</h3>
          <p className="text-sm text-zinc-400">We'll review your KYC documents and get back to you within 24-48 hours.</p>
          <button onClick={onComplete} className="px-6 py-2 bg-zinc-800 text-white rounded-xl text-sm">Go to Dashboard</button>
        </div>
      )}
    </div>
  );
}
