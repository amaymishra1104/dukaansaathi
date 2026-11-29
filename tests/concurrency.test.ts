import { test, describe } from 'node:test';
import assert from 'node:assert';
import './setup';
import {
  createCustomer,
  getCustomerById,
  executeTransaction,
  getTransactions,
} from '../lib/db';

describe('Stage 6: Concurrency & ACID Row Locking Invariants', () => {
  test('20 parallel writes to the same customer serialise with row locking without lost updates', async () => {
    // 1. Create a dedicated customer for concurrency verification
    const uniqueName = `Concurrent Buyer ${Date.now()}`;
    const customer = await createCustomer(uniqueName, '9999988888');
    assert.strictEqual(customer.balancePaise, 0, 'Initial balance must be 0');

    // 2. Fire 20 concurrent credit transactions of 5,000 paise (₹50) each simultaneously
    const writeCount = 20;
    const writeAmountPaise = 5000;
    const expectedTotalAddedPaise = writeCount * writeAmountPaise; // 100,000 paise (₹1,000)

    const concurrentWrites = Array.from({ length: writeCount }, (_, i) => {
      const idempotencyKey = `conc-write-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`;
      return executeTransaction({
        customerId: customer.id,
        type: 'CREDIT',
        amountPaise: writeAmountPaise,
        description: `Parallel Credit ${i + 1}`,
        idempotencyKey,
      });
    });

    const results = await Promise.all(concurrentWrites);
    assert.strictEqual(results.length, 20, 'All 20 writes must complete');

    for (const r of results) {
      assert.strictEqual(r.isDuplicate, false, 'None of the distinct writes should be duplicates');
      assert.strictEqual(r.transaction.amountPaise, writeAmountPaise);
    }

    // 3. Verify final customer balance matches exact sum of the 20 writes
    const updatedCustomer = await getCustomerById(customer.id);
    assert.ok(updatedCustomer, 'Customer must exist');
    assert.strictEqual(
      updatedCustomer.balancePaise,
      expectedTotalAddedPaise,
      `Final balance must exactly equal ${expectedTotalAddedPaise} paise (₹1,000), got ${updatedCustomer.balancePaise}`
    );

    // 4. Verify transaction history ledger invariant: sum(CREDIT) - sum(PAYMENT) === customer.balancePaise
    const txHistory = await getTransactions(100, customer.id);
    assert.strictEqual(txHistory.length, 20, 'Ledger must contain all 20 entries');

    const ledgerNet = txHistory.reduce(
      (sum, t) => sum + (t.type === 'CREDIT' ? t.amountPaise : -t.amountPaise),
      0
    );
    assert.strictEqual(
      ledgerNet,
      updatedCustomer.balancePaise,
      'Ledger history sum must strictly match customer balance'
    );
  });

  test('10 parallel partial payments properly reduce balance without lost updates', async () => {
    // 1. Create a customer with 50,000 paise balance
    const uniqueName = `Payment Buyer ${Date.now()}`;
    const customer = await createCustomer(uniqueName);

    // Seed 50,000 paise
    await executeTransaction({
      customerId: customer.id,
      type: 'CREDIT',
      amountPaise: 50000,
      description: 'Opening credit',
      idempotencyKey: `seed-pay-${Date.now()}`,
    });

    // 2. Fire 10 concurrent payments of 3,000 paise each = 30,000 paise total payment
    const paymentCount = 10;
    const paymentAmountPaise = 3000;
    const expectedRemaining = 50000 - paymentCount * paymentAmountPaise; // 20,000 paise

    const concurrentPayments = Array.from({ length: paymentCount }, (_, i) => {
      const idempotencyKey = `conc-pay-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`;
      return executeTransaction({
        customerId: customer.id,
        type: 'PAYMENT',
        amountPaise: paymentAmountPaise,
        description: `Parallel Payment ${i + 1}`,
        idempotencyKey,
      });
    });

    const results = await Promise.all(concurrentPayments);
    assert.strictEqual(results.length, 10);

    const updatedCustomer = await getCustomerById(customer.id);
    assert.ok(updatedCustomer);
    assert.strictEqual(
      updatedCustomer.balancePaise,
      expectedRemaining,
      `Balance must be ${expectedRemaining} paise, got ${updatedCustomer.balancePaise}`
    );
  });
});
