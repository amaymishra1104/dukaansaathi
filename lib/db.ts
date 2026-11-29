import fs from 'fs';
import path from 'path';
import { Customer, Transaction, ShopSettings, StoreData } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'dukaansaathi.json');

// In-memory fallback if disk write fails or running in read-only environment
let inMemoryStore: StoreData | null = null;

// Mutex lock to serialize balance updates and prevent concurrent race conditions
let writeLock: Promise<void> = Promise.resolve();

function getInitialDemoData(): StoreData {
  const now = new Date();
  const formatIso = (hoursAgo: number) =>
    new Date(now.getTime() - hoursAgo * 3600 * 1000).toISOString();

  const customers: Customer[] = [
    {
      id: 'cust-1',
      name: 'Rahul Sharma',
      phone: '9876543210',
      balancePaise: 150000, // ₹1,500.00
      aliases: ['राहुल', 'राहुल शर्मा', 'rahul'],
      createdAt: formatIso(72),
      updatedAt: formatIso(2),
    },
    {
      id: 'cust-2',
      name: 'Ramesh Patel',
      phone: '9823456789',
      balancePaise: 230000, // ₹2,300.00
      aliases: ['रमेश', 'रमेश पटेल', 'ramesh'],
      createdAt: formatIso(60),
      updatedAt: formatIso(5),
    },
    {
      id: 'cust-3',
      name: 'Priya Verma',
      phone: '9711223344',
      balancePaise: 75000, // ₹750.00
      aliases: ['प्रिया', 'प्रिया वर्मा', 'priya'],
      createdAt: formatIso(48),
      updatedAt: formatIso(12),
    },
    {
      id: 'cust-4',
      name: 'Amit Jain',
      phone: '9988776655',
      balancePaise: 320000, // ₹3,200.00
      aliases: ['अमित', 'अमित जैन', 'amit'],
      createdAt: formatIso(40),
      updatedAt: formatIso(3),
    },
    {
      id: 'cust-5',
      name: 'Suresh Gupta',
      phone: '9123456780',
      balancePaise: 110000, // ₹1,100.00
      aliases: ['सुरेश', 'सुरेश गुप्ता', 'suresh'],
      createdAt: formatIso(36),
      updatedAt: formatIso(8),
    },
    {
      id: 'cust-6',
      name: 'Sunita Devi',
      phone: '9810123456',
      balancePaise: 45000, // ₹450.00
      aliases: ['सुनीता', 'सुनीता देवी', 'sunita'],
      createdAt: formatIso(30),
      updatedAt: formatIso(15),
    },
    {
      id: 'cust-7',
      name: 'Vikram Singh',
      phone: '9765432109',
      balancePaise: 280000, // ₹2,800.00
      aliases: ['विक्रम', 'विक्रम सिंह', 'vikram'],
      createdAt: formatIso(24),
      updatedAt: formatIso(1),
    },
    {
      id: 'cust-8',
      name: 'Pooja Mehra',
      phone: '9654321870',
      balancePaise: 90000, // ₹900.00
      aliases: ['पूजा', 'पूजा मेहरा', 'pooja', 'puja'],
      createdAt: formatIso(20),
      updatedAt: formatIso(7),
    },
    {
      id: 'cust-9',
      name: 'Deepak Chawla',
      phone: '9871122334',
      balancePaise: 175000, // ₹1,750.00
      aliases: ['दीपक', 'दीपक चावला', 'deepak'],
      createdAt: formatIso(18),
      updatedAt: formatIso(4),
    },
    {
      id: 'cust-10',
      name: 'Neha Agarwal',
      phone: '9911998877',
      balancePaise: 35000, // ₹350.00
      aliases: ['नेहा', 'नेहा अग्रवाल', 'neha'],
      createdAt: formatIso(12),
      updatedAt: formatIso(6),
    },
  ];

  const transactions: Transaction[] = [
    // Opening balance transactions to satisfy exact ledger invariant sum(CREDIT) - sum(PAYMENT) === balance
    {
      id: 'tx-init-1',
      customerId: 'cust-1',
      customerName: 'Rahul Sharma',
      type: 'CREDIT',
      amountPaise: 100000,
      previousBalancePaise: 0,
      updatedBalancePaise: 100000,
      description: 'Purana Bahi-Khata Opening Balance',
      timestamp: formatIso(72),
      idempotencyKey: 'seed-init-1',
    },
    {
      id: 'tx-1',
      customerId: 'cust-1',
      customerName: 'Rahul Sharma',
      type: 'CREDIT',
      amountPaise: 50000,
      previousBalancePaise: 100000,
      updatedBalancePaise: 150000,
      description: 'Atta & Mustard Oil udhaar',
      timestamp: formatIso(2),
      idempotencyKey: 'seed-tx-1',
    },
    {
      id: 'tx-init-2',
      customerId: 'cust-2',
      customerName: 'Ramesh Patel',
      type: 'CREDIT',
      amountPaise: 150000,
      previousBalancePaise: 0,
      updatedBalancePaise: 150000,
      description: 'Purana Bahi-Khata Opening Balance',
      timestamp: formatIso(60),
      idempotencyKey: 'seed-init-2',
    },
    {
      id: 'tx-2',
      customerId: 'cust-2',
      customerName: 'Ramesh Patel',
      type: 'CREDIT',
      amountPaise: 80000,
      previousBalancePaise: 150000,
      updatedBalancePaise: 230000,
      description: 'Dairy products & spices',
      timestamp: formatIso(5),
      idempotencyKey: 'seed-tx-2',
    },
    {
      id: 'tx-init-3',
      customerId: 'cust-3',
      customerName: 'Priya Verma',
      type: 'CREDIT',
      amountPaise: 125000,
      previousBalancePaise: 0,
      updatedBalancePaise: 125000,
      description: 'Purana Bahi-Khata Opening Balance',
      timestamp: formatIso(48),
      idempotencyKey: 'seed-init-3',
    },
    {
      id: 'tx-3',
      customerId: 'cust-3',
      customerName: 'Priya Verma',
      type: 'PAYMENT',
      amountPaise: 50000,
      previousBalancePaise: 125000,
      updatedBalancePaise: 75000,
      description: 'Cash repayment by Priya',
      timestamp: formatIso(12),
      idempotencyKey: 'seed-tx-3',
    },
    {
      id: 'tx-init-4',
      customerId: 'cust-4',
      customerName: 'Amit Jain',
      type: 'CREDIT',
      amountPaise: 200000,
      previousBalancePaise: 0,
      updatedBalancePaise: 200000,
      description: 'Purana Bahi-Khata Opening Balance',
      timestamp: formatIso(40),
      idempotencyKey: 'seed-init-4',
    },
    {
      id: 'tx-4',
      customerId: 'cust-4',
      customerName: 'Amit Jain',
      type: 'CREDIT',
      amountPaise: 120000,
      previousBalancePaise: 200000,
      updatedBalancePaise: 320000,
      description: 'Basmati rice 10kg bag',
      timestamp: formatIso(3),
      idempotencyKey: 'seed-tx-4',
    },
    {
      id: 'tx-init-5',
      customerId: 'cust-5',
      customerName: 'Suresh Gupta',
      type: 'CREDIT',
      amountPaise: 110000,
      previousBalancePaise: 0,
      updatedBalancePaise: 110000,
      description: 'Purana Bahi-Khata Opening Balance',
      timestamp: formatIso(36),
      idempotencyKey: 'seed-init-5',
    },
    {
      id: 'tx-init-6',
      customerId: 'cust-6',
      customerName: 'Sunita Devi',
      type: 'CREDIT',
      amountPaise: 45000,
      previousBalancePaise: 0,
      updatedBalancePaise: 45000,
      description: 'Purana Bahi-Khata Opening Balance',
      timestamp: formatIso(30),
      idempotencyKey: 'seed-init-6',
    },
    {
      id: 'tx-init-7',
      customerId: 'cust-7',
      customerName: 'Vikram Singh',
      type: 'CREDIT',
      amountPaise: 380000,
      previousBalancePaise: 0,
      updatedBalancePaise: 380000,
      description: 'Purana Bahi-Khata Opening Balance',
      timestamp: formatIso(24),
      idempotencyKey: 'seed-init-7',
    },
    {
      id: 'tx-5',
      customerId: 'cust-7',
      customerName: 'Vikram Singh',
      type: 'PAYMENT',
      amountPaise: 100000,
      previousBalancePaise: 380000,
      updatedBalancePaise: 280000,
      description: 'Google Pay transfer received',
      timestamp: formatIso(1),
      idempotencyKey: 'seed-tx-5',
    },
    {
      id: 'tx-init-8',
      customerId: 'cust-8',
      customerName: 'Pooja Mehra',
      type: 'CREDIT',
      amountPaise: 90000,
      previousBalancePaise: 0,
      updatedBalancePaise: 90000,
      description: 'Purana Bahi-Khata Opening Balance',
      timestamp: formatIso(20),
      idempotencyKey: 'seed-init-8',
    },
    {
      id: 'tx-init-9',
      customerId: 'cust-9',
      customerName: 'Deepak Chawla',
      type: 'CREDIT',
      amountPaise: 175000,
      previousBalancePaise: 0,
      updatedBalancePaise: 175000,
      description: 'Purana Bahi-Khata Opening Balance',
      timestamp: formatIso(18),
      idempotencyKey: 'seed-init-9',
    },
    {
      id: 'tx-init-10',
      customerId: 'cust-10',
      customerName: 'Neha Agarwal',
      type: 'CREDIT',
      amountPaise: 35000,
      previousBalancePaise: 0,
      updatedBalancePaise: 35000,
      description: 'Purana Bahi-Khata Opening Balance',
      timestamp: formatIso(12),
      idempotencyKey: 'seed-init-10',
    },
  ];

  const settings: ShopSettings = {
    shopName: 'Shree Ganesh Kirana Store',
    shopkeeperName: 'Ramesh Ji',
    preferredLanguage: 'hinglish',
    currency: 'INR',
    onboarded: true,
  };

  return {
    settings,
    customers,
    transactions,
    lastResetAt: now.toISOString(),
  };
}

export function loadStore(): StoreData {
  if (inMemoryStore) {
    return inMemoryStore;
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      inMemoryStore = JSON.parse(content);
      return inMemoryStore!;
    }
  } catch (err) {
    console.warn('Could not read from disk store, using memory fallback:', err);
  }

  // If file doesn't exist or failed to load, initialize with demo data
  const initial = getInitialDemoData();
  inMemoryStore = initial;
  saveStoreSync(initial);
  return initial;
}

function saveStoreSync(data: StoreData): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tempFile = `${DATA_FILE}.${Date.now()}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempFile, DATA_FILE);
  } catch (err) {
    console.warn('Could not persist to disk, stored in memory:', err);
  }
}

// Thread-safe mutex transaction wrapper
export async function withLock<T>(fn: () => Promise<T> | T): Promise<T> {
  let unlock: () => void = () => {};
  const current = new Promise<void>((resolve) => {
    unlock = resolve;
  });
  const prev = writeLock;
  writeLock = current;
  await prev;
  try {
    return await fn();
  } finally {
    unlock();
  }
}

export async function getShopSettings(): Promise<ShopSettings> {
  const store = loadStore();
  return store.settings;
}

export async function updateShopSettings(settings: Partial<ShopSettings>): Promise<ShopSettings> {
  return withLock(() => {
    const store = loadStore();
    store.settings = { ...store.settings, ...settings };
    saveStoreSync(store);
    return store.settings;
  });
}

export async function getCustomers(searchQuery?: string): Promise<Customer[]> {
  const store = loadStore();
  let list = [...store.customers];
  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    list = list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.includes(q))
    );
  }
  // Sort by highest balance first, then name
  return list.sort((a, b) => b.balancePaise - a.balancePaise);
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  const store = loadStore();
  return store.customers.find((c) => c.id === id) || null;
}

export async function findCustomerByName(nameQuery: string): Promise<Customer | null> {
  const store = loadStore();
  const normalizedQuery = nameQuery.toLowerCase().trim().normalize('NFC');
  if (!normalizedQuery) return null;

  // 1. Exact match on customer name
  const exact = store.customers.find(
    (c) => c.name.toLowerCase().normalize('NFC') === normalizedQuery
  );
  if (exact) return exact;

  // 2. Exact match on aliases
  const byAlias = store.customers.find((c) =>
    c.aliases?.some((a) => a.toLowerCase().normalize('NFC') === normalizedQuery)
  );
  if (byAlias) return byAlias;

  // No substring or fuzzy matching - return null so caller must create or ask
  return null;
}

export async function createCustomer(name: string, phone?: string): Promise<Customer> {
  const trimmedName = name.trim().replace(/\s+/g, ' ');
  if (!trimmedName) {
    throw new Error('Customer name is required');
  }

  return withLock(() => {
    const store = loadStore();
    const normalizedLower = trimmedName.toLowerCase().normalize('NFC');
    const existing = store.customers.find(
      (c) => c.name.toLowerCase().normalize('NFC').trim().replace(/\s+/g, ' ') === normalizedLower
    );
    if (existing) {
      return existing;
    }

    const newCustomer: Customer = {
      id: `cust-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: trimmedName,
      phone: phone?.trim() || undefined,
      balancePaise: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    store.customers.push(newCustomer);
    saveStoreSync(store);
    return newCustomer;
  });
}

export interface ExecuteTransactionParams {
  customerId: string;
  type: 'CREDIT' | 'PAYMENT';
  amountPaise: number;
  description?: string;
  idempotencyKey?: string;
}

export async function executeTransaction(
  params: ExecuteTransactionParams
): Promise<{ transaction: Transaction; customer: Customer; isDuplicate: boolean }> {
  // Validate integer amount in paise within safe bounds
  if (
    typeof params.amountPaise !== 'number' ||
    !Number.isSafeInteger(params.amountPaise) ||
    params.amountPaise <= 0 ||
    params.amountPaise > 100000000
  ) {
    throw new Error('Invalid amount: must be an integer between 1 and 100000000 paise');
  }

  return withLock(() => {
    const store = loadStore();

    // Idempotency check: if transaction with this idempotency key already exists, return it
    if (params.idempotencyKey) {
      const existingTx = store.transactions.find(
        (t) => t.idempotencyKey === params.idempotencyKey
      );
      if (existingTx) {
        const cust = store.customers.find((c) => c.id === existingTx.customerId);
        return {
          transaction: existingTx,
          customer: cust || {
            id: existingTx.customerId,
            name: existingTx.customerName,
            balancePaise: existingTx.updatedBalancePaise,
            createdAt: existingTx.timestamp,
            updatedAt: existingTx.timestamp,
          },
          isDuplicate: true,
        };
      }
    }

    const customerIndex = store.customers.findIndex(
      (c) => c.id === params.customerId
    );

    if (customerIndex === -1) {
      throw new Error(`Customer with ID ${params.customerId} not found`);
    }

    const customer = store.customers[customerIndex];
    const previousBalance = customer.balancePaise;
    let newBalance = previousBalance;

    if (params.type === 'CREDIT') {
      newBalance = previousBalance + params.amountPaise;
    } else if (params.type === 'PAYMENT') {
      // Overpayment check: do NOT silently clamp!
      if (params.amountPaise > previousBalance) {
        throw new Error(
          `Payment amount (₹${params.amountPaise / 100}) exceeds customer balance (₹${previousBalance / 100})`
        );
      }
      newBalance = previousBalance - params.amountPaise;
    }

    // Ledger invariant check: customer balance must equal the sum of CREDIT minus PAYMENT
    const customerTxHistory = store.transactions.filter(
      (t) => t.customerId === customer.id
    );
    const historicalNet = customerTxHistory.reduce((sum, t) => {
      return sum + (t.type === 'CREDIT' ? t.amountPaise : -t.amountPaise);
    }, 0);
    const expectedBalance =
      historicalNet + (params.type === 'CREDIT' ? params.amountPaise : -params.amountPaise);

    if (newBalance !== expectedBalance) {
      throw new Error(
        `Ledger invariant failure: calculated balance ${newBalance} does not match ledger history sum ${expectedBalance}`
      );
    }

    const tx: Transaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      customerId: customer.id,
      customerName: customer.name,
      type: params.type,
      amountPaise: params.amountPaise,
      previousBalancePaise: previousBalance,
      updatedBalancePaise: newBalance,
      description: params.description || (params.type === 'CREDIT' ? 'Udhaar' : 'Jama / Payment'),
      timestamp: new Date().toISOString(),
      idempotencyKey: params.idempotencyKey,
    };

    // Update customer in ledger
    store.customers[customerIndex] = {
      ...customer,
      balancePaise: newBalance,
      updatedAt: tx.timestamp,
    };

    // Prepend transaction to the ledger
    store.transactions.unshift(tx);

    saveStoreSync(store);

    return {
      transaction: tx,
      customer: store.customers[customerIndex],
      isDuplicate: false,
    };
  });
}

export async function getTransactions(
  limit = 50,
  customerId?: string
): Promise<Transaction[]> {
  const store = loadStore();
  let list = [...store.transactions];
  if (customerId) {
    list = list.filter((t) => t.customerId === customerId);
  }
  return list.slice(0, limit);
}

export async function resetDemoData(): Promise<StoreData> {
  return withLock(() => {
    const fresh = getInitialDemoData();
    inMemoryStore = fresh;
    saveStoreSync(fresh);
    return fresh;
  });
}

export async function getDashboardSummary() {
  const store = loadStore();
  const totalOutstandingPaise = store.customers.reduce(
    (sum, c) => sum + c.balancePaise,
    0
  );
  const totalCustomers = store.customers.length;

  const todayStr = new Date().toISOString().split('T')[0];
  const todayTransactions = store.transactions.filter(
    (t) => t.timestamp.startsWith(todayStr)
  );

  const todayCreditPaise = todayTransactions
    .filter((t) => t.type === 'CREDIT')
    .reduce((sum, t) => sum + t.amountPaise, 0);

  const todayPaymentPaise = todayTransactions
    .filter((t) => t.type === 'PAYMENT')
    .reduce((sum, t) => sum + t.amountPaise, 0);

  // Top 5 highest outstanding debtors
  const topDebtors = [...store.customers]
    .filter((c) => c.balancePaise > 0)
    .sort((a, b) => b.balancePaise - a.balancePaise)
    .slice(0, 5);

  return {
    totalOutstandingPaise,
    totalOutstandingRupees: totalOutstandingPaise / 100,
    totalCustomers,
    todayTransactionsCount: todayTransactions.length,
    todayCreditPaise,
    todayCreditRupees: todayCreditPaise / 100,
    todayPaymentPaise,
    todayPaymentRupees: todayPaymentPaise / 100,
    topDebtors,
    recentTransactions: store.transactions.slice(0, 8),
    settings: store.settings,
  };
}
