'use client';

import React, { useState } from 'react';
import { Store, User, Globe, ArrowRight, X } from 'lucide-react';
import { ShopSettings } from '@/lib/types';
import { soundBox } from '@/lib/audio-chimes';

interface OnboardingModalProps {
  isOpen: boolean;
  settings: ShopSettings;
  onSave: (settings: ShopSettings) => Promise<void>;
  onClose?: () => void;
  canClose?: boolean;
}

export function OnboardingModal({
  isOpen,
  settings,
  onSave,
  onClose,
  canClose = false,
}: OnboardingModalProps) {
  const [shopName, setShopName] = useState(settings.shopName || '');
  const [shopkeeperName, setShopkeeperName] = useState(settings.shopkeeperName || '');
  const [preferredLanguage, setPreferredLanguage] = useState<ShopSettings['preferredLanguage']>(
    settings.preferredLanguage || 'hinglish'
  );
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim()) return;
    setLoading(true);
    try {
      soundBox.play('click');
      await onSave({
        shopName: shopName.trim(),
        shopkeeperName: shopkeeperName.trim(),
        preferredLanguage,
        currency: 'INR',
        onboarded: true,
      });
      soundBox.play('success');
      if (onClose) onClose();
    } catch (err) {
      console.error(err);
      soundBox.play('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-lg bg-[#FAF8F5] rounded-3xl border border-[#E2DDD2] shadow-2xl p-6 sm:p-8 text-[#0E382B] relative">
        {canClose && onClose && (
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#EAE5DA] text-[#5C6B64] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#0E382B] flex items-center justify-center shadow-lg shadow-[#0E382B]/20">
            <Store className="w-6 h-6 text-[#10B981]" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0E382B]">
              DukaanSaathi में आपका स्वागत है
            </h2>
            <p className="text-xs sm:text-sm text-[#5C6B64]">
              Apni dukan ka digital khata set up karein
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          {/* Shop Name */}
          <div>
            <label className="block text-xs font-semibold text-[#0E382B] uppercase tracking-wider mb-1.5">
              Dukan Ka Naam (Shop Name) *
            </label>
            <div className="relative">
              <Store className="w-5 h-5 text-[#86968F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Shree Ganesh Kirana Store"
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-[#DCD6C9] focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:border-transparent text-sm font-medium text-[#0E382B] shadow-2xs"
              />
            </div>
          </div>

          {/* Shopkeeper Name */}
          <div>
            <label className="block text-xs font-semibold text-[#0E382B] uppercase tracking-wider mb-1.5">
              Aapka Naam (Shopkeeper Name)
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-[#86968F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={shopkeeperName}
                onChange={(e) => setShopkeeperName(e.target.value)}
                placeholder="e.g. Ramesh Patel"
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-[#DCD6C9] focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:border-transparent text-sm font-medium text-[#0E382B] shadow-2xs"
              />
            </div>
          </div>

          {/* Preferred Language */}
          <div>
            <label className="block text-xs font-semibold text-[#0E382B] uppercase tracking-wider mb-1.5">
              Voice & Interface Language
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'hinglish', label: 'Hinglish', sub: 'हिंग्लिश' },
                { id: 'hi-IN', label: 'हिन्दी', sub: 'Hindi' },
                { id: 'en-IN', label: 'English', sub: 'अंग्रेज़ी' },
              ].map((lang) => (
                <button
                  type="button"
                  key={lang.id}
                  onClick={() => setPreferredLanguage(lang.id as ShopSettings['preferredLanguage'])}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    preferredLanguage === lang.id
                      ? 'bg-[#0E382B] text-white border-[#0E382B] shadow-md shadow-[#0E382B]/20'
                      : 'bg-white text-[#0E382B] border-[#DCD6C9] hover:bg-[#F2EFE8]'
                  }`}
                >
                  <div className="text-sm font-bold">{lang.label}</div>
                  <div
                    className={`text-[11px] ${
                      preferredLanguage === lang.id ? 'text-[#A7F3D0]' : 'text-[#718079]'
                    }`}
                  >
                    {lang.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !shopName.trim()}
              className="w-full flex items-center justify-center space-x-2 py-3.5 rounded-2xl bg-[#0E382B] text-white font-semibold text-sm hover:bg-[#124234] focus:outline-none focus:ring-4 focus:ring-[#10B981]/30 transition-all shadow-lg shadow-[#0E382B]/20 disabled:opacity-50 cursor-pointer"
            >
              <span>{loading ? 'Khata Taiyaar Ho Raha Hai...' : 'Khata Shuru Karein'}</span>
              <ArrowRight className="w-4 h-4 text-[#10B981]" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
