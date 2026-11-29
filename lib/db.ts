import fs from 'fs';
import path from 'path';
import { Pool, PoolClient } from 'pg';
import { Customer, Transaction, ShopSettings, StoreData } from './types';

export function getDataFilePath(): string {
  return process.env.DATA_FILE_PATH || path.join(process.cwd(), 'data', 'dukaansaathi.json');
}

export function getDataDirPath(): string {
  return path.dirname(getDataFilePath());
}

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

// PostgreSQL Connection & Multi-Tenancy Pool
let pgPool: Pool | null = null;
let pgSchemaInitialized = false;

export function getPgPool(): Pool | null {
  if (!process.env.DATABASE_URL) return null;
  if (!pgPool) {
    const isLocal =
      process.env.DATABASE_URL.includes('localhost') ||
      process.env.DATABASE_URL.includes('127.0.0.1');
    pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: isLocal ? false : true,
    });
  }
  return pgPool;
}

export async function ensurePostgresSchema(pool: Pool): Promise<void> {
  if (pgSchemaInitialized) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shops (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      shopkeeper_name TEXT,
      preferred_language TEXT,
      onboarded BOOLEAN DEFAULT true,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL REFERENCES shops(id),
      name TEXT NOT NULL,
      phone TEXT,
      balance_paise BIGINT NOT NULL DEFAULT 0,
      aliases TEXT[] NOT NULL DEFAULT '{}',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS entries (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL REFERENCES shops(id),
      customer_id TEXT NOT NULL REFERENCES customers(id),
      type TEXT NOT NULL,
      amount_paise BIGINT NOT NULL,
      previous_balance_paise BIGINT NOT NULL,
      updated_balance_paise BIGINT NOT NULL,
      description TEXT,
      idempotency_key TEXT UNIQUE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    INSERT INTO shops (id, name, shopkeeper_name, preferred_language, onboarded, created_at)
    VALUES ('default-shop', 'Shree Ganesh Kirana Store', 'Ramesh Ji', 'hinglish', true, NOW())
    ON CONFLICT (id) DO NOTHING;
  `);

  pgSchemaInitialized = true;
}

export function loadStore(): StoreData {
  if (inMemoryStore) {
    return inMemoryStore;
  }

  const dataDir = getDataDirPath();
  const dataFile = getDataFilePath();

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (fs.existsSync(dataFile)) {
    try {
      const content = fs.readFileSync(dataFile, 'utf-8');
      inMemoryStore = JSON.parse(content);
      return inMemoryStore!;
    } catch (err) {
      console.error('Failed to read from disk store:', err);
      throw new Error('Database persistence failure: could not read store from disk');
    }
  }

  // If file doesn't exist, initialize with demo data
  const initial = getInitialDemoData();
  inMemoryStore = initial;
  saveStoreSync(initial);
  return initial;
}

function saveStoreSync(data: StoreData): void {
  try {
    const dataDir = getDataDirPath();
    const dataFile = getDataFilePath();

    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const payload = JSON.stringify(data, null, 2);
    const tempFile = `${dataFile}.${Date.now()}.${Math.random().toString(36).substring(2, 6)}.tmp`;

    // On Windows / OneDrive syncing folders, atomic rename can occasionally throw EPERM/EBUSY.
    // Try atomic temp rename with retry, falling back to direct write.
    let saved = false;
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        fs.writeFileSync(tempFile, payload, 'utf-8');
        fs.renameSync(tempFile, dataFile);
        saved = true;
        break;
      } catch {
        if (fs.existsSync(tempFile)) {
          try {
            fs.unlinkSync(tempFile);
          } catch {
            // ignore
          }
        }
        if (attempt === 4) {
          fs.writeFileSync(dataFile, payload, 'utf-8');
          saved = true;
        }
      }
    }

    if (!saved) {
      throw new Error('Could not persist data to disk after retries');
    }
  } catch (err) {
    console.error('Failed to persist store to disk:', err);
    throw new Error('Database persistence failure: could not save to persistent store');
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

export async function getShopSettings(shopId = 'default-shop'): Promise<ShopSettings> {
  const pool = getPgPool();
  if (pool) {
    await ensurePostgresSchema(pool);
    const res = await pool.query(
      'SELECT name, shopkeeper_name, preferred_language, onboarded FROM shops WHERE id = $1',
      [shopId]
    );
    if (res.rows.length > 0) {
      const row = res.rows[0];
      return {
        shopName: row.name,
        shopkeeperName: row.shopkeeper_name || '',
        preferredLanguage: (row.preferred_language as 'hi-IN' | 'en-IN' | 'hinglish') || 'hinglish',
        currency: 'INR',
        onboarded: row.onboarded ?? true,
      };
    }
  }

  const store = loadStore();
  return store.settings;
}

export async function updateShopSettings(
  settings: Partial<ShopSettings>,
  shopId = 'default-shop'
): Promise<ShopSettings> {
  const pool = getPgPool();
  if (pool) {
    await ensurePostgresSchema(pool);
    const current = await getShopSettings(shopId);
    const updated: ShopSettings = { ...current, ...settings };
    await pool.query(
      `UPDATE shops
       SET name = $1, shopkeeper_name = $2, preferred_language = $3, onboarded = $4
       WHERE id = $5`,
      [updated.shopName, updated.shopkeeperName, updated.preferredLanguage, updated.onboarded, shopId]
    );
    return updated;
  }

  return withLock(() => {
    const store = loadStore();
    store.settings = { ...store.settings, ...settings };
    saveStoreSync(store);
    return store.settings;
  });
}

export async function getCustomers(
  searchQuery?: string,
  shopId = 'default-shop'
): Promise<Customer[]> {
  const pool = getPgPool();
  if (pool) {
    await ensurePostgresSchema(pool);
    let query =
      'SELECT id, shop_id, name, phone, balance_paise, aliases, created_at, updated_at FROM customers WHERE shop_id = $1';
    const params: (string | number)[] = [shopId];
    if (searchQuery && searchQuery.trim()) {
      query += ' AND (name ILIKE $2 OR phone ILIKE $2)';
      params.push(`%${searchQuery.trim()}%`);
    }
    query += ' ORDER BY balance_paise DESC, name ASC';
    const res = await pool.query(query, params);
    return res.rows.map((r) => ({
      id: r.id,
      shopId: r.shop_id,
      name: r.name,
      phone: r.phone || undefined,
      balancePaise: Number(r.balance_paise),
      aliases: r.aliases || [],
      createdAt: new Date(r.created_at).toISOString(),
      updatedAt: new Date(r.updated_at).toISOString(),
    }));
  }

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

export async function getCustomerById(
  id: string,
  shopId = 'default-shop'
): Promise<Customer | null> {
  const pool = getPgPool();
  if (pool) {
    await ensurePostgresSchema(pool);
    const res = await pool.query(
      'SELECT id, shop_id, name, phone, balance_paise, aliases, created_at, updated_at FROM customers WHERE id = $1 AND shop_id = $2',
      [id, shopId]
    );
    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    return {
      id: r.id,
      shopId: r.shop_id,
      name: r.name,
      phone: r.phone || undefined,
      balancePaise: Number(r.balance_paise),
      aliases: r.aliases || [],
      createdAt: new Date(r.created_at).toISOString(),
      updatedAt: new Date(r.updated_at).toISOString(),
    };
  }

  const store = loadStore();
  return store.customers.find((c) => c.id === id) || null;
}

export async function findCustomerByName(
  nameQuery: string,
  shopId = 'default-shop'
): Promise<Customer | null> {
  const normalizedQuery = nameQuery.toLowerCase().trim().normalize('NFC');
  if (!normalizedQuery) return null;

  const pool = getPgPool();
  if (pool) {
    await ensurePostgresSchema(pool);
    const res = await pool.query(
      'SELECT id, shop_id, name, phone, balance_paise, aliases, created_at, updated_at FROM customers WHERE shop_id = $1',
      [shopId]
    );
    for (const r of res.rows) {
      if (r.name.toLowerCase().normalize('NFC') === normalizedQuery) {
        return {
          id: r.id,
          shopId: r.shop_id,
          name: r.name,
          phone: r.phone || undefined,
          balancePaise: Number(r.balance_paise),
          aliases: r.aliases || [],
          createdAt: new Date(r.created_at).toISOString(),
          updatedAt: new Date(r.updated_at).toISOString(),
        };
      }
      if (r.aliases && Array.isArray(r.aliases)) {
        if (r.aliases.some((a: string) => a.toLowerCase().normalize('NFC') === normalizedQuery)) {
          return {
            id: r.id,
            shopId: r.shop_id,
            name: r.name,
            phone: r.phone || undefined,
            balancePaise: Number(r.balance_paise),
            aliases: r.aliases,
            createdAt: new Date(r.created_at).toISOString(),
            updatedAt: new Date(r.updated_at).toISOString(),
          };
        }
      }
    }
    return null;
  }

  const store = loadStore();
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

  return null;
}

export async function createCustomer(
  name: string,
  phone?: string,
  shopId = 'default-shop'
): Promise<Customer> {
  const trimmedName = name.trim().replace(/\s+/g, ' ');
  if (!trimmedName) {
    throw new Error('Customer name is required');
  }

  const pool = getPgPool();
  if (pool) {
    await ensurePostgresSchema(pool);
    const existing = await findCustomerByName(trimmedName, shopId);
    if (existing) {
      return existing;
    }
    const newId = `cust-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date();
    await pool.query(
      `INSERT INTO customers (id, shop_id, name, phone, balance_paise, aliases, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 0, '{}', $5, $5)`,
      [newId, shopId, trimmedName, phone?.trim() || null, now]
    );
    return {
      id: newId,
      shopId,
      name: trimmedName,
      phone: phone?.trim() || undefined,
      balancePaise: 0,
      aliases: [],
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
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
      shopId,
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

async function executeTransactionPg(
  pool: Pool,
  params: ExecuteTransactionParams,
  shopId = 'default-shop'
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

  await ensurePostgresSchema(pool);
  const client: PoolClient = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Idempotency check
    if (params.idempotencyKey) {
      const existingRes = await client.query(
        `SELECT e.*, c.name as customer_name, c.balance_paise as customer_balance, c.created_at as cust_created, c.updated_at as cust_updated
         FROM entries e
         JOIN customers c ON e.customer_id = c.id
         WHERE e.idempotency_key = $1 AND e.shop_id = $2`,
        [params.idempotencyKey, shopId]
      );
      if (existingRes.rows.length > 0) {
        const row = existingRes.rows[0];
        await client.query('COMMIT');
        return {
          transaction: {
            id: row.id,
            shopId: row.shop_id,
            customerId: row.customer_id,
            customerName: row.customer_name,
            type: row.type as 'CREDIT' | 'PAYMENT',
            amountPaise: Number(row.amount_paise),
            previousBalancePaise: Number(row.previous_balance_paise),
            updatedBalancePaise: Number(row.updated_balance_paise),
            description: row.description,
            timestamp: new Date(row.created_at).toISOString(),
            idempotencyKey: row.idempotency_key,
          },
          customer: {
            id: row.customer_id,
            shopId: row.shop_id,
            name: row.customer_name,
            balancePaise: Number(row.customer_balance),
            createdAt: new Date(row.cust_created).toISOString(),
            updatedAt: new Date(row.cust_updated).toISOString(),
          },
          isDuplicate: true,
        };
      }
    }

    // 2. Select customer with row lock FOR UPDATE
    const custRes = await client.query(
      `SELECT id, shop_id, name, phone, balance_paise, aliases, created_at, updated_at
       FROM customers
       WHERE id = $1 AND shop_id = $2
       FOR UPDATE`,
      [params.customerId, shopId]
    );

    if (custRes.rows.length === 0) {
      throw new Error(`Customer with ID ${params.customerId} not found`);
    }

    const custRow = custRes.rows[0];
    const prevBalance = Number(custRow.balance_paise);
    let newBalance = prevBalance;

    if (params.type === 'CREDIT') {
      newBalance = prevBalance + params.amountPaise;
    } else if (params.type === 'PAYMENT') {
      if (params.amountPaise > prevBalance) {
        throw new Error(
          `Payment amount (₹${params.amountPaise / 100}) exceeds customer balance (₹${prevBalance / 100})`
        );
      }
      newBalance = prevBalance - params.amountPaise;
    }

    // 3. Verify ledger invariant
    const histRes = await client.query(
      `SELECT type, amount_paise FROM entries WHERE customer_id = $1 AND shop_id = $2`,
      [params.customerId, shopId]
    );
    const historicalNet = histRes.rows.reduce((sum, r) => {
      const amt = Number(r.amount_paise);
      return sum + (r.type === 'CREDIT' ? amt : -amt);
    }, 0);
    const expectedBalance =
      historicalNet + (params.type === 'CREDIT' ? params.amountPaise : -params.amountPaise);

    if (newBalance !== expectedBalance) {
      throw new Error(
        `Ledger invariant failure: calculated balance ${newBalance} does not match ledger history sum ${expectedBalance}`
      );
    }

    // 4. Insert entry
    const entryId = `tx-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date();
    await client.query(
      `INSERT INTO entries (id, shop_id, customer_id, type, amount_paise, previous_balance_paise, updated_balance_paise, description, idempotency_key, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        entryId,
        shopId,
        params.customerId,
        params.type,
        params.amountPaise,
        prevBalance,
        newBalance,
        params.description || (params.type === 'CREDIT' ? 'Udhaar' : 'Jama / Payment'),
        params.idempotencyKey || null,
        now,
      ]
    );

    // 5. Update customer balance
    await client.query(
      `UPDATE customers SET balance_paise = $1, updated_at = $2 WHERE id = $3 AND shop_id = $4`,
      [newBalance, now, params.customerId, shopId]
    );

    await client.query('COMMIT');

    const updatedCustomer: Customer = {
      id: custRow.id,
      shopId: custRow.shop_id,
      name: custRow.name,
      phone: custRow.phone || undefined,
      balancePaise: newBalance,
      aliases: custRow.aliases || [],
      createdAt: new Date(custRow.created_at).toISOString(),
      updatedAt: now.toISOString(),
    };

    const transaction: Transaction = {
      id: entryId,
      shopId,
      customerId: custRow.id,
      customerName: custRow.name,
      type: params.type,
      amountPaise: params.amountPaise,
      previousBalancePaise: prevBalance,
      updatedBalancePaise: newBalance,
      description: params.description || (params.type === 'CREDIT' ? 'Udhaar' : 'Jama / Payment'),
      timestamp: now.toISOString(),
      idempotencyKey: params.idempotencyKey,
    };

    return { transaction, customer: updatedCustomer, isDuplicate: false };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function executeTransaction(
  params: ExecuteTransactionParams,
  shopId = 'default-shop'
): Promise<{ transaction: Transaction; customer: Customer; isDuplicate: boolean }> {
  const pool = getPgPool();
  if (pool) {
    return executeTransactionPg(pool, params, shopId);
  }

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
      shopId,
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
  customerId?: string,
  shopId = 'default-shop'
): Promise<Transaction[]> {
  const pool = getPgPool();
  if (pool) {
    await ensurePostgresSchema(pool);
    let q = `
      SELECT e.id, e.shop_id, e.customer_id, c.name as customer_name, e.type, e.amount_paise, e.previous_balance_paise, e.updated_balance_paise, e.description, e.idempotency_key, e.created_at
      FROM entries e
      JOIN customers c ON e.customer_id = c.id
      WHERE e.shop_id = $1
    `;
    const p: (string | number)[] = [shopId];
    if (customerId) {
      q += ' AND e.customer_id = $2';
      p.push(customerId);
    }
    q += ` ORDER BY e.created_at DESC LIMIT $${p.length + 1}`;
    p.push(limit);
    const res = await pool.query(q, p);
    return res.rows.map((r) => ({
      id: r.id,
      shopId: r.shop_id,
      customerId: r.customer_id,
      customerName: r.customer_name,
      type: r.type as 'CREDIT' | 'PAYMENT',
      amountPaise: Number(r.amount_paise),
      previousBalancePaise: Number(r.previous_balance_paise),
      updatedBalancePaise: Number(r.updated_balance_paise),
      description: r.description,
      timestamp: new Date(r.created_at).toISOString(),
      idempotencyKey: r.idempotency_key,
    }));
  }

  const store = loadStore();
  let list = [...store.transactions];
  if (customerId) {
    list = list.filter((t) => t.customerId === customerId);
  }
  return list.slice(0, limit);
}

export async function resetDemoData(shopId = 'default-shop'): Promise<StoreData> {
  const pool = getPgPool();
  if (pool) {
    await ensurePostgresSchema(pool);
    await pool.query('DELETE FROM entries WHERE shop_id = $1', [shopId]);
    await pool.query('DELETE FROM customers WHERE shop_id = $1', [shopId]);
    const demo = getInitialDemoData();
    for (const c of demo.customers) {
      await pool.query(
        `INSERT INTO customers (id, shop_id, name, phone, balance_paise, aliases, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [c.id, shopId, c.name, c.phone || null, c.balancePaise, c.aliases || [], c.createdAt, c.updatedAt]
      );
    }
    for (const t of demo.transactions) {
      await pool.query(
        `INSERT INTO entries (id, shop_id, customer_id, type, amount_paise, previous_balance_paise, updated_balance_paise, description, idempotency_key, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          t.id,
          shopId,
          t.customerId,
          t.type,
          t.amountPaise,
          t.previousBalancePaise,
          t.updatedBalancePaise,
          t.description,
          t.idempotencyKey,
          t.timestamp,
        ]
      );
    }
    return demo;
  }

  return withLock(() => {
    const fresh = getInitialDemoData();
    inMemoryStore = fresh;
    saveStoreSync(fresh);
    return fresh;
  });
}

export async function getDashboardSummary(shopId = 'default-shop') {
  const pool = getPgPool();
  if (pool) {
    await ensurePostgresSchema(pool);
    const settings = await getShopSettings(shopId);
    const custs = await getCustomers(undefined, shopId);
    const txs = await getTransactions(50, undefined, shopId);

    const totalOutstandingPaise = custs.reduce((sum, c) => sum + c.balancePaise, 0);
    const totalCustomers = custs.length;

    const todayStr = new Date().toISOString().split('T')[0];
    const todayTransactions = txs.filter((t) => t.timestamp.startsWith(todayStr));
    const todayCreditPaise = todayTransactions
      .filter((t) => t.type === 'CREDIT')
      .reduce((sum, t) => sum + t.amountPaise, 0);
    const todayPaymentPaise = todayTransactions
      .filter((t) => t.type === 'PAYMENT')
      .reduce((sum, t) => sum + t.amountPaise, 0);
    const topDebtors = [...custs]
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
      recentTransactions: txs.slice(0, 8),
      settings,
    };
  }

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
