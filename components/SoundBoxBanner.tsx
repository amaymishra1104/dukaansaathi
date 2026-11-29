'use client';

import React from 'react';
import { Volume2, CheckCircle2, ShieldCheck } from 'lucide-react';

interface SoundBoxBannerProps {
  activeNotification: {
    customerName: string;
    amount: number;
    type: 'CREDIT' | 'PAYMENT';
    newBalance: number;
  } | null;
  onDismiss: () => void;
}

export function SoundBoxBanner({ activeNotification, onDismiss }: SoundBoxBannerProps) {
  if (!activeNotification) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-[#0E382B] text-white rounded-3xl p-4 shadow-2xl border border-[#16513F] animate-in fade-in slide-in-from-bottom-5">
      <div className="flex items-start space-x-3">
        <div className="w-10 h-10 rounded-2xl bg-[#10B981] flex items-center justify-center text-[#0E382B] shrink-0 shadow-md">
          <Volume2 className="w-5 h-5 animate-pulse" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#10B981]">
              DukaanSaathi SoundBox
            </span>
            <button
              onClick={onDismiss}
              className="text-white/60 hover:text-white text-xs"
            >
              ✕
            </button>
          </div>
          <div className="text-sm font-bold text-white mt-0.5 truncate">
            {activeNotification.customerName}
          </div>
          <div className="text-xs text-emerald-200 mt-0.5">
            {activeNotification.type === 'CREDIT'
              ? `₹${activeNotification.amount.toLocaleString('en-IN')} Udhaar Add Hua`
              : `₹${activeNotification.amount.toLocaleString('en-IN')} Jama Hua`}
          </div>
          <div className="text-[11px] text-white/70 mt-1">
            Naya Baaki: ₹{activeNotification.newBalance.toLocaleString('en-IN')}
          </div>
        </div>
      </div>
    </div>
  );
}
