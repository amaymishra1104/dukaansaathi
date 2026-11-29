'use client';

import React from 'react';
import { Crown, ArrowRight, AlertTriangle } from 'lucide-react';
import { Customer } from '@/lib/types';

interface TopDebtorsCardProps {
  debtors: Customer[];
  onSelectCustomer: (customer: Customer) => void;
}

export function TopDebtorsCard({ debtors, onSelectCustomer }: TopDebtorsCardProps) {
  if (debtors.length === 0) return null;

  return (
    <div className="bg-white rounded-3xl border border-[#E2DDD2] p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-700">
            <Crown className="w-3.5 h-3.5" />
          </div>
          <h4 className="text-xs font-bold text-[#0E382B] uppercase tracking-wider">
            Sabse Zyada Udhaar (Top Debtors)
          </h4>
        </div>
        <span className="text-[11px] text-[#718079] font-medium">Top 5</span>
      </div>

      <div className="space-y-2">
        {debtors.map((c, index) => {
          const balRupees = c.balancePaise / 100;
          return (
            <div
              key={c.id}
              onClick={() => onSelectCustomer(c)}
              className="flex items-center justify-between p-2.5 rounded-2xl bg-[#FAF8F5] hover:bg-[#F2EFE8] border border-[#EAE5DA] transition-colors cursor-pointer group"
            >
              <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                <span className="w-5 h-5 rounded-full bg-[#0E382B]/10 text-[#0E382B] text-[10px] font-bold flex items-center justify-center shrink-0">
                  {index + 1}
                </span>
                <span className="text-xs font-bold text-[#0E382B] truncate group-hover:text-[#10B981]">
                  {c.name}
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs font-black text-rose-700">
                  ₹{balRupees.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
