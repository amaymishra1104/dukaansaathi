import { test, describe } from 'node:test';
import assert from 'node:assert';
import './setup';
import {
  executeTransaction,
  createCustomer,
  findCustomerByName,
  getCustomerById,
} from '../lib/db';
import { enforceTestDatabaseIsolation } from './setup';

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
    let rahul = await findCustomerByName('Rahul Sharma');
    if (!rahul) {
      rahul = await createCustomer('Rahul Sharma', '9876543210');
    }
    const freshRahul = await getCustomerById(rahul.id);
    assert.ok(freshRahul, 'Rahul Sharma must exist');
    const excessiveAmount = freshRahul.balancePaise + 10000;

    await assert.rejects(
      async () => {
        await executeTransaction({
          customerId: freshRahul.id,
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
    let cust = await findCustomerByName('Ramesh Patel');
    if (!cust) {
      cust = await createCustomer('Ramesh Patel', '9823456789');
    }
    const freshCust = await getCustomerById(cust.id);
    assert.ok(freshCust, 'Customer must exist');
    const balBefore = freshCust.balancePaise;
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

  test('Test isolation: refuses to run if DATABASE_URL is not localhost and does not contain test', () => {
    const origUrl = process.env.DATABASE_URL;
    try {
      process.env.DATABASE_URL = 'postgres://prod-db.aws.com:5432/khata_production';
      assert.throws(
        () => {
          enforceTestDatabaseIsolation();
        },
        /TEST ISOLATION GUARD/
      );

      // Allows localhost
      process.env.DATABASE_URL = 'postgres://localhost:5432/my_db';
      assert.doesNotThrow(() => enforceTestDatabaseIsolation());

      // Allows 127.0.0.1
      process.env.DATABASE_URL = 'postgres://127.0.0.1:5432/my_db';
      assert.doesNotThrow(() => enforceTestDatabaseIsolation());

      // Allows database named with test
      process.env.DATABASE_URL = 'postgres://db.internal:5432/dukaansaathi_test';
      assert.doesNotThrow(() => enforceTestDatabaseIsolation());
    } finally {
      process.env.DATABASE_URL = origUrl;
    }
  });
});
