export type TransactionType = 'CREDIT' | 'PAYMENT';

export interface Customer {
  id: string;
  shopId?: string;
  name: string;
  phone?: string;
  balancePaise: number; // Integer paise (e.g. ₹1,500 = 150000)
  aliases?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  shopId?: string;
  customerId: string;
  customerName: string;
  type: TransactionType;
  amountPaise: number;
  previousBalancePaise: number;
  updatedBalancePaise: number;
  description?: string;
  timestamp: string;
  idempotencyKey?: string;
}

export interface Shop {
  id: string;
  name: string;
  shopkeeperName?: string;
  preferredLanguage?: string;
  onboarded: boolean;
  createdAt: string;
}

export interface ShopSettings {
  shopName: string;
  shopkeeperName: string;
  preferredLanguage: 'hi-IN' | 'en-IN' | 'hinglish';
  currency: string;
  onboarded: boolean;
}

export interface StoreData {
  settings: ShopSettings;
  customers: Customer[];
  transactions: Transaction[];
  lastResetAt?: string;
}

export type AssistantVoiceState =
  | 'ready'
  | 'listening'
  | 'processing'
  | 'awaiting_confirmation'
  | 'success'
  | 'error';

export type IntentType =
  | 'ADD_CREDIT'
  | 'RECORD_PAYMENT'
  | 'CHECK_BALANCE'
  | 'LIST_CUSTOMERS'
  | 'VIEW_TRANSACTIONS'
  | 'TOP_DEBTOR'
  | 'CONFIRM'
  | 'CANCEL'
  | 'UPDATE_AMOUNT'
  | 'HELP'
  | 'UNKNOWN';

export interface ParsedIntent {
  intent: IntentType;
  customerName?: string;
  matchedCustomer?: Customer;
  amount?: number; // In Rupees
  amountPaise?: number; // In Paise
  description?: string;
  rawText: string;
  confidence: number;
  requiresConfirmation: boolean;
  clarificationPrompt?: string;
  proposedReply?: string;
}

export interface PendingConfirmation {
  id: string; // Confirmation token
  intent: TransactionType;
  customerId?: string;
  customerName: string;
  isNewCustomer: boolean;
  amount: number;
  amountPaise: number;
  previousBalancePaise: number;
  projectedBalancePaise: number;
  description?: string;
  rawText: string;
  createdAt: number;
}
