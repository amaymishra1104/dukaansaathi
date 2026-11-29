'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Navbar } from '@/components/Navbar';
import { DashboardMetrics } from '@/components/DashboardMetrics';
import { VoiceController } from '@/components/VoiceController';
import { CustomerList } from '@/components/CustomerList';
import { TransactionLedger } from '@/components/TransactionLedger';
import { TopDebtorsCard } from '@/components/TopDebtorsCard';
import { ConfirmationModal } from '@/components/ConfirmationModal';
import { CustomerDetailModal } from '@/components/CustomerDetailModal';
import { OnboardingModal } from '@/components/OnboardingModal';
import { SoundBoxBanner } from '@/components/SoundBoxBanner';
import {
  Customer,
  Transaction,
  ShopSettings,
  PendingConfirmation,
  AssistantVoiceState,
} from '@/lib/types';
import { soundBox } from '@/lib/audio-chimes';
import { speakText } from '@/lib/speech';

export default function DukaanSaathiApp() {
  const [settings, setSettings] = useState<ShopSettings>({
    shopName: 'Shree Ganesh Kirana Store',
    shopkeeperName: 'Ramesh Ji',
    preferredLanguage: 'hinglish',
    currency: 'INR',
    onboarded: true,
  });

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [topDebtors, setTopDebtors] = useState<Customer[]>([]);
  const [metrics, setMetrics] = useState({
    totalOutstandingPaise: 0,
    totalCustomers: 0,
    todayCreditPaise: 0,
    todayPaymentPaise: 0,
    todayTransactionsCount: 0,
  });

  const [pendingConfirmation, setPendingConfirmation] =
    useState<PendingConfirmation | null>(null);
  const [isSavingTransaction, setIsSavingTransaction] = useState(false);

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [voiceState, setVoiceState] = useState<AssistantVoiceState>('ready');

  const [soundboxNotification, setSoundboxNotification] = useState<{
    customerName: string;
    amount: number;
    type: 'CREDIT' | 'PAYMENT';
    newBalance: number;
  } | null>(null);

  const ledgerSectionRef = useRef<HTMLDivElement>(null);

  // Fetch initial dashboard and customer data
  const loadDashboardData = useCallback(async () => {
    try {
      const [dashRes, custRes, txRes, setRes] = await Promise.all([
        fetch('/api/dashboard').then((r) => r.json()),
        fetch('/api/customers').then((r) => r.json()),
        fetch('/api/transactions?limit=50').then((r) => r.json()),
        fetch('/api/settings').then((r) => r.json()),
      ]);

      if (dashRes.success) {
        setMetrics({
          totalOutstandingPaise: dashRes.data.totalOutstandingPaise,
          totalCustomers: dashRes.data.totalCustomers,
          todayCreditPaise: dashRes.data.todayCreditPaise,
          todayPaymentPaise: dashRes.data.todayPaymentPaise,
          todayTransactionsCount: dashRes.data.todayTransactionsCount,
        });
        setTopDebtors(dashRes.data.topDebtors || []);
      }

      if (custRes.success) {
        setCustomers(custRes.data);
      }

      if (txRes.success) {
        setTransactions(txRes.data);
      }

      if (setRes.success && setRes.data) {
        setSettings(setRes.data);
        if (!setRes.data.onboarded) {
          setShowOnboarding(true);
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    const fetchInit = async () => {
      try {
        const [dashRes, custRes, txRes, setRes] = await Promise.all([
          fetch('/api/dashboard').then((r) => r.json()),
          fetch('/api/customers').then((r) => r.json()),
          fetch('/api/transactions?limit=50').then((r) => r.json()),
          fetch('/api/settings').then((r) => r.json()),
        ]);

        if (ignore) return;

        if (dashRes.success) {
          setMetrics({
            totalOutstandingPaise: dashRes.data.totalOutstandingPaise,
            totalCustomers: dashRes.data.totalCustomers,
            todayCreditPaise: dashRes.data.todayCreditPaise,
            todayPaymentPaise: dashRes.data.todayPaymentPaise,
            todayTransactionsCount: dashRes.data.todayTransactionsCount,
          });
          setTopDebtors(dashRes.data.topDebtors || []);
        }

        if (custRes.success) {
          setCustomers(custRes.data);
        }

        if (txRes.success) {
          setTransactions(txRes.data);
        }

        if (setRes.success && setRes.data) {
          setSettings(setRes.data);
          if (!setRes.data.onboarded) {
            setShowOnboarding(true);
          }
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      }
    };
    fetchInit();
    return () => {
      ignore = true;
    };
  }, []);

  // Update Settings
  const handleUpdateSettings = async (newSettings: Partial<ShopSettings>) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings),
      });
      const data = await res.json();
      if (data.success) {
        setSettings(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Reset Demo Data
  const handleResetDemo = async () => {
    const res = await fetch('/api/reset-demo', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      await loadDashboardData();
    }
  };

  // Create Customer
  const handleCreateCustomer = async (name: string, phone?: string) => {
    const res = await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone }),
    });
    const data = await res.json();
    if (data.success) {
      await loadDashboardData();
    }
  };

  // Execute Confirmed Transaction (with duplicate prevention & idempotency key)
  const handleExecuteConfirmedTransaction = async (
    pending: PendingConfirmation,
    overriddenAmount?: number
  ) => {
    if (isSavingTransaction) return;
    setIsSavingTransaction(true);

    try {
      const finalAmount = overriddenAmount || pending.amount;
      const finalAmountPaise = Math.round(finalAmount * 100);

      // Key derived only from pending.id (created once when confirmation is created)
      const idempotencyKey =
        overriddenAmount && overriddenAmount !== pending.amount
          ? `idemp-${pending.id}-upd-${finalAmountPaise}`
          : `idemp-${pending.id}`;

      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: pending.customerId,
          customerName: pending.customerName,
          createIfMissing: pending.isNewCustomer ? true : undefined,
          type: pending.intent,
          amountPaise: finalAmountPaise,
          description:
            pending.intent === 'CREDIT' ? 'Voice Udhaar Entry' : 'Voice Jama / Payment',
          idempotencyKey,
        }),
      });

      const result = await res.json();

      if (result.success) {
        if (result.data.isDuplicate) {
          setPendingConfirmation(null);
          await loadDashboardData();
          return;
        }

        const updatedCustomer = result.data.customer;

        soundBox.play('success');

        // Confetti burst on transaction success!
        try {
          confetti({
            particleCount: 70,
            spread: 60,
            origin: { y: 0.75 },
            colors: ['#10B981', '#0E382B', '#F59E0B'],
          });
        } catch {
          // ignore
        }

        // Show SoundBox visual alert
        setSoundboxNotification({
          customerName: updatedCustomer.name,
          amount: finalAmount,
          type: pending.intent,
          newBalance: updatedCustomer.balancePaise / 100,
        });

        // Spoken voice feedback
        const spokenMsg =
          pending.intent === 'CREDIT'
            ? `Ho gaya! ${updatedCustomer.name} ke account mein ${finalAmount} rupaye add kar diye hain. Unka total udhaar ab ${(
                updatedCustomer.balancePaise / 100
              ).toLocaleString('en-IN')} rupaye hai.`
            : `Ho gaya! ${updatedCustomer.name} ka ${finalAmount} rupaye payment jama ho gaya hai. Unka baaki udhaar ab ${(
                updatedCustomer.balancePaise / 100
              ).toLocaleString('en-IN')} rupaye hai.`;

        speakText(spokenMsg, settings.preferredLanguage);

        // Reload data
        await loadDashboardData();

        // Clear confirmation
        setPendingConfirmation(null);

        // Auto dismiss soundbox banner after 6s
        setTimeout(() => setSoundboxNotification(null), 6000);
      } else {
        soundBox.play('error');
        alert(`Transaction save nahi ho paya: ${result.error}`);
      }
    } catch (err) {
      console.error('Transaction execution failed:', err);
      soundBox.play('error');
    } finally {
      setIsSavingTransaction(false);
    }
  };

  // Quick Action from customer card: directly opens ConfirmationModal without prompt/alert
  const handleQuickAction = (customer: Customer, type: 'CREDIT' | 'PAYMENT') => {
    const defaultAmount = 500;
    const prevBal = customer.balancePaise;
    const amtPaise = defaultAmount * 100;
    const projBal =
      type === 'CREDIT' ? prevBal + amtPaise : Math.max(0, prevBal - amtPaise);

    setPendingConfirmation({
      id: `quick-${Date.now()}`,
      intent: type,
      customerId: customer.id,
      customerName: customer.name,
      isNewCustomer: false,
      amount: defaultAmount,
      amountPaise: amtPaise,
      previousBalancePaise: prevBal,
      projectedBalancePaise: projBal,
      rawText: `Manual quick action for ${customer.name}: ₹${defaultAmount}`,
      createdAt: Date.now(),
    });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0E382B] flex flex-col font-sans selection:bg-[#10B981]/20">
      {/* Top Navbar */}
      <Navbar
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onResetDemo={handleResetDemo}
        onOpenOnboarding={() => setShowOnboarding(true)}
      />

      {/* Demo sample data banner */}
      <div className="bg-[#0E382B] text-white py-2 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <span className="inline-block w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
            <span className="font-semibold text-emerald-300 uppercase tracking-wider text-[10px]">
              Prototype Mode:
            </span>
            <span className="text-white/90 hidden sm:inline">
              Real voice recognition & SQLite persistent ledger with Indian Kirana sample data.
            </span>
            <span className="text-white/90 sm:hidden">
              Voice Khata for Kirana Stores.
            </span>
          </div>
          <button
            onClick={handleResetDemo}
            className="text-[11px] underline text-emerald-300 hover:text-white cursor-pointer font-medium"
          >
            Reset Demo Data
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* KPI Dashboard Metrics */}
        <DashboardMetrics
          totalOutstandingPaise={metrics.totalOutstandingPaise}
          totalCustomers={metrics.totalCustomers}
          todayCreditPaise={metrics.todayCreditPaise}
          todayPaymentPaise={metrics.todayPaymentPaise}
          todayTransactionsCount={metrics.todayTransactionsCount}
        />

        {/* Central Voice Assistant Section */}
        <div className="w-full">
          <VoiceController
            customers={customers}
            settings={settings}
            onInitiateConfirmation={(pending) => setPendingConfirmation(pending)}
            onExecuteConfirmedTransaction={handleExecuteConfirmedTransaction}
            onCancelPending={() => setPendingConfirmation(null)}
            onNavigateToCustomer={(cust) => setSelectedCustomer(cust)}
            onViewTransactions={() => {
              ledgerSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
            pendingConfirmation={pendingConfirmation}
            onVoiceStateChange={setVoiceState}
          />
        </div>

        {/* Two Columns: Left Customers + Top Debtors, Right Transaction Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <TopDebtorsCard
              debtors={topDebtors}
              onSelectCustomer={(c) => setSelectedCustomer(c)}
            />
            <CustomerList
              customers={customers}
              onSelectCustomer={(c) => setSelectedCustomer(c)}
              onQuickAction={handleQuickAction}
              onCreateCustomer={handleCreateCustomer}
            />
          </div>

          {/* Right Column (7 Cols) */}
          <div ref={ledgerSectionRef} className="lg:col-span-7">
            <TransactionLedger
              transactions={transactions}
              onSelectCustomerByName={(name) => {
                const found = customers.find((c) => c.name === name);
                if (found) setSelectedCustomer(found);
              }}
            />
          </div>
        </div>
      </main>

      {/* Confirmation Modal */}
      <ConfirmationModal
        pending={pendingConfirmation}
        onConfirm={handleExecuteConfirmedTransaction}
        onCancel={() => setPendingConfirmation(null)}
        isSaving={isSavingTransaction}
        assistantVoiceState={voiceState}
      />

      {/* Customer Detail & Historical Ledger Modal */}
      <CustomerDetailModal
        customer={selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        onQuickAction={handleQuickAction}
      />

      {/* Shop Onboarding / Settings Modal */}
      <OnboardingModal
        isOpen={showOnboarding}
        settings={settings}
        onSave={async (newSet) => {
          await handleUpdateSettings(newSet);
          setShowOnboarding(false);
        }}
        onClose={() => setShowOnboarding(false)}
        canClose={true}
      />

      {/* SoundBox Floating Banner */}
      <SoundBoxBanner
        activeNotification={soundboxNotification}
        onDismiss={() => setSoundboxNotification(null)}
      />

      {/* Footer */}
      <footer className="mt-auto border-t border-[#E7E2D8] bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-xs text-[#718079] space-y-1">
          <p className="font-semibold text-[#0E382B]">
            DukaanSaathi (दुकानसाथी) &bull; Voice-first AI Khata for India&apos;s Retailers
          </p>
          <p className="text-[11px] text-[#86968F]">
            Designed for Kirana stores, local provision merchants, and family businesses.
          </p>
        </div>
      </footer>
    </div>
  );
}
