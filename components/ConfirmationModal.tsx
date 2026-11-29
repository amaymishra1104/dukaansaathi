'use client';

import React, { useState } from 'react';
import {
  Check,
  X,
  UserPlus,
  Edit2,
  Mic,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { PendingConfirmation } from '@/lib/types';
import { soundBox } from '@/lib/audio-chimes';

interface ConfirmationModalProps {
  pending: PendingConfirmation | null;
  onConfirm: (pending: PendingConfirmation, overriddenAmount?: number) => Promise<void>;
  onCancel: () => void;
  isSaving: boolean;
  assistantVoiceState?: string;
}

export function ConfirmationModal({
  pending,
  onConfirm,
  onCancel,
  isSaving,
}: ConfirmationModalProps) {
  const [editingAmount, setEditingAmount] = useState(false);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [prevId, setPrevId] = useState<string | null>(null);

  if (pending && pending.id !== prevId) {
    setPrevId(pending.id);
    setCustomAmount(pending.amount.toString());
    setEditingAmount(false);
  }

  if (!pending) return null;

  const currentAmountNum = parseFloat(customAmount) || pending.amount;
  const currentAmountPaise = Math.round(currentAmountNum * 100);

  const projectedBalancePaise =
    pending.intent === 'CREDIT'
      ? pending.previousBalancePaise + currentAmountPaise
      : Math.max(0, pending.previousBalancePaise - currentAmountPaise);

  const handleConfirmClick = () => {
    soundBox.play('click');
    onConfirm(pending, currentAmountNum);
  };

  const handleCancelClick = () => {
    soundBox.play('stop');
    onCancel();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-lg bg-[#FAF8F5] rounded-3xl border border-[#E2DDD2] shadow-2xl p-6 sm:p-7 text-[#0E382B] relative overflow-hidden">
        {/* Top Header Banner */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E7E2D8]">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 flex items-center justify-center border border-amber-500/30">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0E382B]">
                Transaction Confirmation (पुष्टि करें)
              </h3>
              <p className="text-xs text-[#5C6B64]">
                Bina confirmation ke koi bhi khata update nahi hoga
              </p>
            </div>
          </div>
          <button
            onClick={handleCancelClick}
            disabled={isSaving}
            className="p-1.5 rounded-full hover:bg-[#EAE5DA] text-[#718079] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Spoken Query Quote */}
        <div className="my-4 p-3 bg-white/80 rounded-2xl border border-[#E2DDD2] text-xs text-[#5C6B64] flex items-center space-x-2.5">
          <Mic className="w-4 h-4 text-[#0E382B] shrink-0" />
          <div className="italic truncate">&ldquo;{pending.rawText}&rdquo;</div>
        </div>

        {/* Customer & Transaction Card */}
        <div className="bg-white rounded-2xl p-5 border border-[#E2DDD2] shadow-xs space-y-4">
          {/* Customer Name */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#718079] uppercase tracking-wider">
              Grahak (Customer)
            </span>
            <div className="flex items-center space-x-2">
              <span className="text-base font-bold text-[#0E382B]">
                {pending.customerName}
              </span>
              {pending.isNewCustomer && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <UserPlus className="w-2.5 h-2.5 mr-1" />
                  Naya Grahak
                </span>
              )}
            </div>
          </div>

          {/* Transaction Type */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#718079] uppercase tracking-wider">
              Entry Type
            </span>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                pending.intent === 'CREDIT'
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {pending.intent === 'CREDIT' ? 'Udhaar Diya (Credit)' : 'Jama Kiya (Payment / Vasool)'}
            </span>
          </div>

          {/* Amount (Editable) */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-semibold text-[#718079] uppercase tracking-wider">
              Rupaye (Amount)
            </span>
            {editingAmount ? (
              <div className="flex items-center space-x-2">
                <span className="text-lg font-bold text-[#0E382B]">₹</span>
                <input
                  type="number"
                  autoFocus
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="w-28 px-2 py-1 text-base font-bold rounded-lg border border-[#10B981] bg-[#FAF8F5] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setEditingAmount(false)}
                  className="text-xs px-2 py-1 rounded bg-[#0E382B] text-white font-medium"
                >
                  OK
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-black text-[#0E382B]">
                  ₹{currentAmountNum.toLocaleString('en-IN')}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingAmount(true)}
                  className="p-1 text-[#718079] hover:text-[#0E382B] rounded hover:bg-[#F2EFE8]"
                  title="Amount badle"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Balance Transition Diagram */}
          <div className="pt-2 border-t border-[#EAE5DA]">
            <div className="text-[11px] font-semibold text-[#718079] uppercase tracking-wider mb-2">
              Khata Balance Prabhav
            </div>
            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#FAF8F5] border border-[#E7E2D8]">
              <div>
                <div className="text-[11px] text-[#718079]">Pehle Ka Udhaar</div>
                <div className="text-sm font-semibold text-[#5C6B64]">
                  ₹{(pending.previousBalancePaise / 100).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="border-l border-[#E2DDD2] pl-3">
                <div className="text-[11px] text-[#718079]">Naya Kul Udhaar</div>
                <div
                  className={`text-base font-black ${
                    pending.intent === 'CREDIT' ? 'text-rose-700' : 'text-emerald-700'
                  }`}
                >
                  ₹{(projectedBalancePaise / 100).toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Voice Option Cue */}
        <div className="mt-4 p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200/60 text-xs text-emerald-900 flex items-start space-x-2.5">
          <Volume2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-emerald-950">
              Aap aawaz se bhi bol sakte hain:
            </div>
            <div className="text-[11px] text-emerald-800 mt-0.5">
              &bull; &ldquo;Haan, kar do&rdquo; ya &ldquo;Save karo&rdquo; &bull; &ldquo;Nahi, cancel karo&rdquo; &bull; &ldquo;Amount 700 kar do&rdquo;
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleCancelClick}
            disabled={isSaving}
            className="flex items-center justify-center space-x-1.5 py-3 rounded-2xl border border-[#DCD6C9] bg-white text-[#5C6B64] hover:bg-[#F2EFE8] font-bold text-sm transition-all cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
            <span>Nahi, Cancel</span>
          </button>

          <button
            type="button"
            onClick={handleConfirmClick}
            disabled={isSaving || currentAmountNum <= 0}
            className="flex items-center justify-center space-x-1.5 py-3 rounded-2xl bg-[#0E382B] text-white font-bold text-sm hover:bg-[#124234] focus:ring-4 focus:ring-[#10B981]/30 transition-all shadow-md shadow-[#0E382B]/20 cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Save Ho Raha Hai...</span>
              </div>
            ) : (
              <>
                <Check className="w-4 h-4 text-[#10B981]" />
                <span>Haan, Save Karo</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
