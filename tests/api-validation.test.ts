import { test, describe } from 'node:test';
import assert from 'node:assert';
import { executeTransaction, createCustomer, loadStore, withLock } from '../lib/db';

describe('Stage 4: Server Validation & Idempotency Invariants', () => {
  test('executeTransaction rejects fractional paise', async () => {
    await assert.rejects(
      async () => {
        await executeTransaction({
          customerId: 'cust-1',
          type: 'CREDIT',
          amountPaise: 50.5 as unknown as number,
        });
      },
      {
        message: /Invalid amount/,
      }
    );
  });

  test('executeTransaction rejects non-positive or excessive amounts', async () => {
    await assert.rejects(
      async () => {
        await executeTransaction({
          customerId: 'cust-1',
          type: 'CREDIT',
          amountPaise: 0,
        });
      },
      {
        message: /Invalid amount/,
      }
    );

    await assert.rejects(
      async () => {
        await executeTransaction({
          customerId: 'cust-1',
          type: 'CREDIT',
          amountPaise: 100000001,
        });
      },
      {
        message: /Invalid amount/,
      }
    );
  });

  test('executeTransaction rejects overpayment without silently clamping', async () => {
    const store = loadStore();
    const rahul = store.customers.find((c) => c.name === 'Rahul Sharma')!;
    const excessiveAmount = rahul.balancePaise + 10000;

    await assert.rejects(
      async () => {
        await executeTransaction({
          customerId: rahul.id,
          type: 'PAYMENT',
          amountPaise: excessiveAmount,
        });
      },
      (err: Error) => {
        return err.message.includes('exceeds customer balance');
      }
    );
  });

  test('Idempotency: Re-submitting identical idempotencyKey returns isDuplicate', async () => {
    const store = loadStore();
    const cust = store.customers.find((c) => c.name === 'Ramesh Patel')!;
    const balBefore = cust.balancePaise;
    const testKey = `test-idemp-key-${Date.now()}`;

    const res1 = await executeTransaction({
      customerId: cust.id,
      type: 'CREDIT',
      amountPaise: 10000,
      idempotencyKey: testKey,
    });
    assert.strictEqual(res1.isDuplicate, false);
    assert.strictEqual(res1.customer.balancePaise, balBefore + 10000);

    // Re-submission
    const res2 = await executeTransaction({
      customerId: cust.id,
      type: 'CREDIT',
      amountPaise: 10000,
      idempotencyKey: testKey,
    });
    assert.strictEqual(res2.isDuplicate, true);
    assert.strictEqual(res2.customer.balancePaise, balBefore + 10000);
  });

  test('createCustomer rejects empty or whitespace-only names', async () => {
    await assert.rejects(
      async () => {
        await createCustomer('   ');
      },
      {
        message: /Customer name is required/,
      }
    );
  });

  test('createCustomer de-duplicates case-insensitively with internal whitespace collapsed', async () => {
    const c1 = await createCustomer('Anil   Kumar');
    const c2 = await createCustomer('anil kumar');
    assert.strictEqual(c1.id, c2.id);
  });
});
