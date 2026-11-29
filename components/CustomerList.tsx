'use client';

import React, { useState } from 'react';
import {
  Search,
  UserPlus,
  Phone,
  ArrowRight,
  TrendingUp,
  PlusCircle,
  MinusCircle,
  FileText,
} from 'lucide-react';
import { Customer } from '@/lib/types';
import { soundBox } from '@/lib/audio-chimes';

interface CustomerListProps {
  customers: Customer[];
  onSelectCustomer: (customer: Customer) => void;
  onQuickAction: (customer: Customer, type: 'CREDIT' | 'PAYMENT') => void;
  onCreateCustomer: (name: string, phone?: string) => Promise<void>;
}

export function CustomerList({
  customers,
  onSelectCustomer,
  onQuickAction,
  onCreateCustomer,
}: CustomerListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase().trim()) ||
      (c.phone && c.phone.includes(searchTerm.trim()))
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setIsAdding(true);
    try {
      soundBox.play('click');
      await onCreateCustomer(newName.trim(), newPhone.trim() || undefined);
      soundBox.play('success');
      setNewName('');
      setNewPhone('');
      setShowAddModal(false);
    } catch (err) {
      console.error(err);
      soundBox.play('error');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E2DDD2] p-5 shadow-xs flex flex-col">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-[#0E382B]">
            Grahak Khata (Customers)
          </h3>
          <p className="text-xs text-[#718079]">
            {customers.length} grahak registered hain
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl bg-[#0E382B] text-white text-xs font-semibold hover:bg-[#124234] transition-colors cursor-pointer shadow-xs"
        >
          <UserPlus className="w-3.5 h-3.5 text-[#10B981]" />
          <span>Naya Customer Jodein</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-[#86968F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Naam ya phone number se khojein..."
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E2DDD2] focus:outline-none focus:ring-2 focus:ring-[#10B981] text-xs sm:text-sm text-[#0E382B] placeholder:text-[#9BA8A1]"
        />
      </div>

      {/* Customer Rows */}
      <div className="divide-y divide-[#EAE5DA] max-h-[440px] overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#86968F]">
            Koi grahak nahi mila. Naya customer jodne ke liye upar button dabayein.
          </div>
        ) : (
          filtered.map((customer) => {
            const balanceRupees = customer.balancePaise / 100;
            const hasUdhaar = customer.balancePaise > 0;

            return (
              <div
                key={customer.id}
                className="py-3 px-2 flex items-center justify-between hover:bg-[#FAF8F5] rounded-2xl transition-colors group"
              >
                {/* Left Profile */}
                <div
                  onClick={() => onSelectCustomer(customer)}
                  className="flex items-center space-x-3 cursor-pointer flex-1 min-w-0 pr-2"
                >
                  <div className="w-10 h-10 rounded-2xl bg-[#0E382B]/10 text-[#0E382B] font-bold text-sm flex items-center justify-center shrink-0">
                    {customer.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0E382B] truncate group-hover:text-[#10B981] transition-colors">
                      {customer.name}
                    </div>
                    <div className="text-[11px] text-[#718079] flex items-center space-x-1">
                      {customer.phone ? (
                        <>
                          <Phone className="w-3 h-3 text-[#86968F]" />
                          <span>{customer.phone}</span>
                        </>
                      ) : (
                        <span>Khata ID: {customer.id.substring(0, 8)}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Amount & Quick Actions */}
                <div className="flex items-center space-x-2 shrink-0">
                  <div
                    onClick={() => onSelectCustomer(customer)}
                    className="text-right cursor-pointer pr-1"
                  >
                    <div
                      className={`text-sm sm:text-base font-black ${
                        hasUdhaar ? 'text-rose-700' : 'text-emerald-700'
                      }`}
                    >
                      ₹{balanceRupees.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-[#718079]">
                      {hasUdhaar ? 'Udhaar Baaki' : 'Chukta (Clear)'}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => onQuickAction(customer, 'CREDIT')}
                      className="p-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition-colors"
                      title="Udhaar Add Karein"
                    >
                      <PlusCircle className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickAction(customer, 'PAYMENT')}
                      className="p-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors"
                      title="Jama / Payment Karein"
                    >
                      <MinusCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Manual Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-[#FAF8F5] rounded-3xl border border-[#E2DDD2] shadow-2xl p-6 text-[#0E382B]">
            <h3 className="text-lg font-bold text-[#0E382B] mb-1">
              Naya Grahak Jodein (New Customer)
            </h3>
            <p className="text-xs text-[#5C6B64] mb-4">
              Grahak ka naam aur mobile number likhein
            </p>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0E382B] uppercase tracking-wider mb-1">
                  Customer Ka Naam *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Mukesh Kumar"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DCD6C9] focus:outline-none focus:ring-2 focus:ring-[#10B981] text-sm text-[#0E382B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0E382B] uppercase tracking-wider mb-1">
                  Mobile Number (Optional)
                </label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="e.g. 9812345678"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DCD6C9] focus:outline-none focus:ring-2 focus:ring-[#10B981] text-sm text-[#0E382B]"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#DCD6C9] bg-white text-[#5C6B64] font-semibold text-xs hover:bg-[#F2EFE8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAdding || !newName.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-[#0E382B] text-white font-semibold text-xs hover:bg-[#124234] disabled:opacity-50"
                >
                  {isAdding ? 'Adding...' : 'Customer Jodein'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
