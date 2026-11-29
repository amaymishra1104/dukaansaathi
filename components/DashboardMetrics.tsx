'use client';

import React from 'react';
import {
  TrendingUp,
  Users,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  IndianRupee,
} from 'lucide-react';

interface DashboardMetricsProps {
  totalOutstandingPaise: number;
  totalCustomers: number;
  todayCreditPaise: number;
  todayPaymentPaise: number;
  todayTransactionsCount: number;
}

export function DashboardMetrics({
  totalOutstandingPaise,
  totalCustomers,
  todayCreditPaise,
  todayPaymentPaise,
  todayTransactionsCount,
}: DashboardMetricsProps) {
  const totalOutstandingRupees = totalOutstandingPaise / 100;
  const todayCreditRupees = todayCreditPaise / 100;
  const todayPaymentRupees = todayPaymentPaise / 100;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* 1. Total Outstanding Udhaar */}
      <div className="bg-white p-5 rounded-3xl border border-[#E2DDD2] shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-[#718079] uppercase tracking-wider">
            Total Udhaar (Outstanding)
          </span>
          <div className="w-9 h-9 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-700">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="text-2xl sm:text-3xl font-black text-[#0E382B] tracking-tight">
            ₹{totalOutstandingRupees.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-[#5C6B64] mt-1 font-medium">
            Market mein baaki kul rashi
          </p>
        </div>
      </div>

      {/* 2. Total Customers */}
      <div className="bg-white p-5 rounded-3xl border border-[#E2DDD2] shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-[#718079] uppercase tracking-wider">
            Kul Grahak (Customers)
          </span>
          <div className="w-9 h-9 rounded-2xl bg-[#0E382B]/10 flex items-center justify-center text-[#0E382B]">
            <Users className="w-4 h-4 text-[#0E382B]" />
          </div>
        </div>
        <div>
          <div className="text-2xl sm:text-3xl font-black text-[#0E382B] tracking-tight">
            {totalCustomers}
          </div>
          <p className="text-[11px] text-[#5C6B64] mt-1 font-medium">
            Active khata accounts
          </p>
        </div>
      </div>

      {/* 3. Today's Credit Given */}
      <div className="bg-white p-5 rounded-3xl border border-[#E2DDD2] shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">
            Aaj Diya Udhaar
          </span>
          <div className="w-9 h-9 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-700 border border-rose-200">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="text-2xl sm:text-3xl font-black text-rose-700 tracking-tight">
            ₹{todayCreditRupees.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-[#718079] mt-1 font-medium">
            Aaj ka naya credit
          </p>
        </div>
      </div>

      {/* 4. Today's Recovered Payment */}
      <div className="bg-white p-5 rounded-3xl border border-[#E2DDD2] shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
            Aaj Jama / Vasool
          </span>
          <div className="w-9 h-9 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-700 border border-emerald-200">
            <ArrowDownLeft className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 tracking-tight">
            ₹{todayPaymentRupees.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-[#718079] mt-1 font-medium">
            {todayTransactionsCount} transactions processed today
          </p>
        </div>
      </div>
    </div>
  );
}
