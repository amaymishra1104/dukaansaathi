'use client';

import React, { useState } from 'react';
import {
  Store,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  Globe,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { ShopSettings } from '@/lib/types';
import { soundBox } from '@/lib/audio-chimes';

interface NavbarProps {
  settings: ShopSettings;
  onUpdateSettings: (newSettings: Partial<ShopSettings>) => void;
  onResetDemo: () => Promise<void>;
  onOpenOnboarding: () => void;
}

export function Navbar({
  settings,
  onUpdateSettings,
  onResetDemo,
  onOpenOnboarding,
}: NavbarProps) {
  const [isResetting, setIsResetting] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(soundBox.isEnabled());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    soundBox.setSoundEnabled(next);
    if (next) soundBox.play('start');
  };

  const handleReset = async () => {
    if (isResetting) return;
    if (
      !confirm(
        'Kya aap demo data reset karna chahte hain? Sabhi purane sample transactions restore ho jayenge.'
      )
    ) {
      return;
    }
    setIsResetting(true);
    try {
      await onResetDemo();
      soundBox.play('success');
      setToastMessage('Demo data safalta-purvak reset ho gaya!');
      setTimeout(() => setToastMessage(null), 3500);
    } catch {
      soundBox.play('error');
      setToastMessage('Reset karne mein truti aayi.');
      setTimeout(() => setToastMessage(null), 3500);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-[#E7E2D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Brand Identity */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#0E382B] flex items-center justify-center shadow-md shadow-[#0E382B]/20 border border-[#16513F]">
              <Store className="w-5 h-5 sm:w-6 sm:h-6 text-[#10B981]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl sm:text-2xl font-bold tracking-tight text-[#0E382B]">
                  Dukaan<span className="text-[#10B981]">Saathi</span>
                </span>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-[#0E382B]/10 text-[#0E382B] border border-[#0E382B]/15">
                  <Sparkles className="w-3 h-3 mr-1 text-[#10B981]" />
                  AI Voice Khata
                </span>
              </div>
              <p className="text-xs text-[#5C6B64] font-medium hidden sm:block">
                दुकानसाथी • किरना दुकान का डिजिटल मुनीम
              </p>
            </div>
          </div>

          {/* Center/Right Shopkeeper & Controls */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Shop Details Chip */}
            <button
              onClick={onOpenOnboarding}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white border border-[#E2DDD2] hover:border-[#0E382B]/30 hover:bg-[#F4F1EA] transition-all text-left shadow-xs"
              title="Dukaan ki details edit karein"
            >
              <div className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
              <div className="text-xs">
                <div className="font-semibold text-[#0E382B] truncate max-w-[110px] sm:max-w-[180px]">
                  {settings.shopName || 'Shree Ganesh Store'}
                </div>
                <div className="text-[11px] text-[#718079] truncate max-w-[110px] sm:max-w-[180px]">
                  {settings.shopkeeperName ? `${settings.shopkeeperName}` : 'Shopkeeper'}
                </div>
              </div>
            </button>

            {/* Language Selector */}
            <div className="relative hidden md:flex items-center">
              <Globe className="w-4 h-4 text-[#5C6B64] absolute left-2.5 pointer-events-none" />
              <select
                value={settings.preferredLanguage}
                onChange={(e) =>
                  onUpdateSettings({
                    preferredLanguage: e.target.value as ShopSettings['preferredLanguage'],
                  })
                }
                className="pl-8 pr-7 py-1.5 text-xs font-medium bg-white border border-[#E2DDD2] rounded-xl text-[#0E382B] focus:outline-none focus:ring-2 focus:ring-[#10B981] cursor-pointer appearance-none hover:bg-[#F4F1EA] transition-colors"
              >
                <option value="hinglish">Hinglish (हिंग्लिश)</option>
                <option value="hi-IN">Hindi (हिन्दी)</option>
                <option value="en-IN">English</option>
              </select>
            </div>

            {/* Audio Feedback Toggle */}
            <button
              onClick={toggleAudio}
              className={`p-2 rounded-xl border transition-colors ${
                audioEnabled
                  ? 'bg-[#0E382B]/10 border-[#0E382B]/20 text-[#0E382B] hover:bg-[#0E382B]/15'
                  : 'bg-white border-[#E2DDD2] text-[#9BA8A1] hover:text-[#5C6B64]'
              }`}
              title={audioEnabled ? 'Chime sound on' : 'Chime sound muted'}
              aria-label="Toggle chime sounds"
            >
              {audioEnabled ? (
                <Volume2 className="w-4 h-4 text-[#0E382B]" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            {/* Reset Demo Data Button */}
            <button
              onClick={handleReset}
              disabled={isResetting}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-xl bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 hover:border-amber-300 transition-all shadow-xs disabled:opacity-50"
              title="Sample demo data reset karein"
            >
              <RotateCcw
                className={`w-3.5 h-3.5 text-amber-700 ${isResetting ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Floating toast notification */}
      {toastMessage && (
        <div className="absolute top-20 right-6 z-50 flex items-center space-x-2 bg-[#0E382B] text-white px-4 py-2.5 rounded-xl shadow-xl border border-[#16513F] text-xs font-medium animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </header>
  );
}
