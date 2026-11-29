'use client';

import React, { useState } from 'react';
import {
  FileText,
  ArrowUpRight,
  ArrowDownLeft,
  Filter,
  Receipt,
  User,
} from 'lucide-react';
import { Transaction } from '@/lib/types';

interface TransactionLedgerProps {
  transactions: Transaction[];
  onSelectCustomerByName?: (name: string) => void;
}

export function TransactionLedger({
  transactions,
  onSelectCustomerByName,
}: TransactionLedgerProps) {
  const [filter, setFilter] = useState<'ALL' | 'CREDIT' | 'PAYMENT'>('ALL');

  const filtered = transactions.filter((t) => {
    if (filter === 'ALL') return true;
    return t.type === filter;
  });

  return (
    <div className="bg-white rounded-3xl border border-[#E2DDD2] p-5 shadow-xs flex flex-col">
      {/* Header & Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-[#0E382B] flex items-center space-x-2">
            <Receipt className="w-4 h-4 text-[#10B981]" />
            <span>Roznamcha (Transaction Ledger)</span>
          </h3>
          <p className="text-xs text-[#718079]">
            Total {transactions.length} entries recorded
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center p-1 bg-[#FAF8F5] rounded-2xl border border-[#E2DDD2]">
          {(['ALL', 'CREDIT', 'PAYMENT'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                filter === tab
                  ? 'bg-[#0E382B] text-white shadow-2xs'
                  : 'text-[#718079] hover:text-[#0E382B]'
              }`}
            >
              {tab === 'ALL' ? 'Sabhi (All)' : tab === 'CREDIT' ? 'Udhaar (+)' : 'Jama (-)'}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions List */}
      <div className="divide-y divide-[#EAE5DA] max-h-[440px] overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#86968F]">
            Koi transactions nahi mile.
          </div>
        ) : (
          filtered.map((tx) => {
            const isCredit = tx.type === 'CREDIT';
            const amtRupees = tx.amountPaise / 100;
            const prevRupees = tx.previousBalancePaise / 100;
            const updatedRupees = tx.updatedBalancePaise / 100;

            return (
              <div
                key={tx.id}
                className="py-3 px-2 flex items-center justify-between hover:bg-[#FAF8F5] rounded-2xl transition-colors"
              >
                {/* Left */}
                <div className="flex items-center space-x-3 min-w-0 pr-2">
                  <div
                    className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                      isCredit
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {isCredit ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : (
                      <ArrowDownLeft className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onSelectCustomerByName?.(tx.customerName)}
                      className="text-sm font-bold text-[#0E382B] hover:text-[#10B981] truncate block text-left"
                    >
                      {tx.customerName}
                    </button>
                    <div className="text-[11px] text-[#718079] truncate">
                      {tx.description} &bull;{' '}
                      {new Date(tx.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>

                {/* Right Amount & Balance Ledger */}
                <div className="text-right shrink-0">
                  <div
                    className={`text-sm sm:text-base font-black ${
                      isCredit ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    {isCredit ? '+' : '-'}₹{amtRupees.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-[#718079]">
                    Bal: ₹{prevRupees.toLocaleString('en-IN')} &rarr; ₹
                    {updatedRupees.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
