'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Phone,
  ArrowUpRight,
  ArrowDownLeft,
  Share2,
  PlusCircle,
  MinusCircle,
  FileSpreadsheet,
} from 'lucide-react';
import { Customer, Transaction } from '@/lib/types';
import { soundBox } from '@/lib/audio-chimes';

interface CustomerDetailModalProps {
  customer: Customer | null;
  onClose: () => void;
  onQuickAction: (customer: Customer, type: 'CREDIT' | 'PAYMENT') => void;
}

export function CustomerDetailModal({
  customer,
  onClose,
  onQuickAction,
}: CustomerDetailModalProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedReminder, setCopiedReminder] = useState(false);

  useEffect(() => {
    if (!customer) return;
    let active = true;
    const loadTx = async () => {
      try {
        const res = await fetch(`/api/customers/${customer.id}`);
        const data = await res.json();
        if (active && data.success) {
          setTransactions(data.data.transactions);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadTx();
    return () => {
      active = false;
    };
  }, [customer]);

  if (!customer) return null;

  const balanceRupees = customer.balancePaise / 100;
  const hasUdhaar = customer.balancePaise > 0;

  const handleCopyReminder = () => {
    const text = `Namaste ${customer.name} ji, aapka dukan par ₹${balanceRupees.toLocaleString('en-IN')} ka udhaar baaki hai. Kripya samay par chukta karein. Dhanyawad!`;
    navigator.clipboard.writeText(text);
    setCopiedReminder(true);
    soundBox.play('click');
    setTimeout(() => setCopiedReminder(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-2xl bg-[#FAF8F5] rounded-3xl border border-[#E2DDD2] shadow-2xl p-6 sm:p-7 text-[#0E382B] max-h-[90vh] flex flex-col relative overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-[#E7E2D8]">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#0E382B] text-[#10B981] font-bold text-xl flex items-center justify-center shadow-md">
              {customer.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#0E382B]">{customer.name}</h3>
              <p className="text-xs text-[#718079] flex items-center space-x-1.5 mt-0.5">
                {customer.phone ? (
                  <>
                    <Phone className="w-3.5 h-3.5 text-[#86968F]" />
                    <span>+91 {customer.phone}</span>
                  </>
                ) : (
                  <span>Grahak ID: {customer.id}</span>
                )}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#EAE5DA] text-[#718079] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Balance & Action Bar */}
        <div className="my-4 p-4 rounded-2xl bg-white border border-[#E2DDD2] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
          <div>
            <div className="text-xs font-bold text-[#718079] uppercase tracking-wider">
              Kul Baaki Khata (Balance)
            </div>
            <div
              className={`text-2xl sm:text-3xl font-black mt-0.5 ${
                hasUdhaar ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              ₹{balanceRupees.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onQuickAction(customer, 'CREDIT')}
              className="flex-1 sm:flex-none flex items-center justify-center space-x-1 px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-xs font-bold transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Udhaar De (+)</span>
            </button>
            <button
              onClick={() => onQuickAction(customer, 'PAYMENT')}
              className="flex-1 sm:flex-none flex items-center justify-center space-x-1 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold transition-colors"
            >
              <MinusCircle className="w-3.5 h-3.5" />
              <span>Jama Kare (-)</span>
            </button>
            {hasUdhaar && (
              <button
                onClick={handleCopyReminder}
                className="flex items-center space-x-1 px-3 py-2 rounded-xl bg-[#0E382B] text-white hover:bg-[#124234] text-xs font-bold transition-colors"
                title="WhatsApp reminder message copy karein"
              >
                <Share2 className="w-3.5 h-3.5 text-[#10B981]" />
                <span className="hidden sm:inline">
                  {copiedReminder ? 'Copied!' : 'Reminder'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Transaction History Ledger */}
        <div className="flex-1 overflow-y-auto pr-1">
          <div className="text-xs font-bold text-[#718079] uppercase tracking-wider mb-2 flex items-center space-x-1.5">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Customer Transaction Ledger (खाता विवरण)</span>
          </div>

          {loading ? (
            <div className="py-8 text-center text-xs text-[#86968F]">
              Ledger load ho raha hai...
            </div>
          ) : transactions.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#86968F] bg-white rounded-2xl border border-[#E2DDD2]">
              Is customer ka koi purana transaction nahi hai.
            </div>
          ) : (
            <div className="space-y-2">
              {transactions.map((tx) => {
                const isCredit = tx.type === 'CREDIT';
                const amtRupees = tx.amountPaise / 100;
                const prevRupees = tx.previousBalancePaise / 100;
                const updatedRupees = tx.updatedBalancePaise / 100;

                return (
                  <div
                    key={tx.id}
                    className="p-3.5 bg-white rounded-2xl border border-[#E2DDD2] flex items-center justify-between shadow-2xs"
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center ${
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
                      <div>
                        <div className="text-xs font-bold text-[#0E382B]">
                          {tx.description || (isCredit ? 'Udhaar' : 'Payment Jama')}
                        </div>
                        <div className="text-[10px] text-[#718079]">
                          {new Date(tx.timestamp).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div
                        className={`text-sm font-black ${
                          isCredit ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {isCredit ? '+' : '-'}₹{amtRupees.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] text-[#718079]">
                        ₹{prevRupees.toLocaleString('en-IN')} &rarr; ₹
                        {updatedRupees.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
