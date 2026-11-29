import { test, describe } from 'node:test';
import assert from 'node:assert';
import './setup';
import { NextRequest } from 'next/server';
import { POST as transactionsPost, GET as transactionsGet } from '../app/api/transactions/route';
import { POST as customersPost } from '../app/api/customers/route';
import { POST as settingsPost, GET as settingsGet } from '../app/api/settings/route';
import { POST as resetDemoPost } from '../app/api/reset-demo/route';

describe('HTTP Route Handlers Integration Tests', () => {
  test('Bad JSON body returns 400 Bad Request', async () => {
    const req = new NextRequest('http://localhost:3000/api/transactions', {
      method: 'POST',
      body: 'this-is-not{json',
      headers: { 'content-type': 'application/json' },
    });
    const res = await transactionsPost(req);
    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.success, false);
    assert.match(data.error, /Invalid JSON/i);
  });

  test('POST /api/transactions with unknown customerId returns 404 Not Found', async () => {
    const req = new NextRequest('http://localhost:3000/api/transactions', {
      method: 'POST',
      body: JSON.stringify({
        customerId: 'cust-nonexistent-999999',
        type: 'CREDIT',
        amountPaise: 5000,
      }),
      headers: { 'content-type': 'application/json' },
    });
    const res = await transactionsPost(req);
    assert.strictEqual(res.status, 404);
    const data = await res.json();
    assert.strictEqual(data.success, false);
    assert.match(data.error, /Customer not found/i);
  });

  test('POST /api/customers with blank or whitespace name returns 400', async () => {
    const req = new NextRequest('http://localhost:3000/api/customers', {
      method: 'POST',
      body: JSON.stringify({
        name: '    ',
      }),
      headers: { 'content-type': 'application/json' },
    });
    const res = await customersPost(req);
    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.success, false);
    assert.match(data.error, /Customer name is required/i);
  });

  test('POST /api/settings ignores unwhitelisted extra fields', async () => {
    const req = new NextRequest('http://localhost:3000/api/settings', {
      method: 'POST',
      body: JSON.stringify({
        shopName: 'Mishra Kirana Store',
        maliciousField: 'exploit',
        balancePaise: 99999999,
        isAdmin: true,
      }),
      headers: { 'content-type': 'application/json' },
    });
    const res = await settingsPost(req);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.data.shopName, 'Mishra Kirana Store');
    assert.strictEqual((data.data as Record<string, unknown>).maliciousField, undefined);
    assert.strictEqual((data.data as Record<string, unknown>).isAdmin, undefined);
  });

  test('GET /api/transactions with limit=abc or limit=-5 is clamped safely without error', async () => {
    // limit=abc -> default 50
    const req1 = new NextRequest('http://localhost:3000/api/transactions?limit=abc');
    const res1 = await transactionsGet(req1);
    assert.strictEqual(res1.status, 200);
    const data1 = await res1.json();
    assert.strictEqual(data1.success, true);
    assert.ok(Array.isArray(data1.data));

    // limit=-5 -> clamped to 1
    const req2 = new NextRequest('http://localhost:3000/api/transactions?limit=-5');
    const res2 = await transactionsGet(req2);
    assert.strictEqual(res2.status, 200);
    const data2 = await res2.json();
    assert.strictEqual(data2.success, true);
    assert.ok(Array.isArray(data2.data));
    assert.ok(data2.data.length <= 1);
  });

  test('POST /api/reset-demo returns 404 when ENABLE_DEMO_RESET is not "true"', async () => {
    const origEnv = process.env.ENABLE_DEMO_RESET;
    try {
      delete process.env.ENABLE_DEMO_RESET;
      const res = await resetDemoPost();
      assert.strictEqual(res.status, 404);
      const data = await res.json();
      assert.strictEqual(data.success, false);
      assert.strictEqual(data.error, 'Not Found');
    } finally {
      process.env.ENABLE_DEMO_RESET = origEnv;
    }
  });

  test('POST /api/transactions with only customerName does not auto-create customer without createIfMissing: true', async () => {
    const unknownName = `Brand New Person ${Date.now()}`;

    // Without createIfMissing -> 404
    const req1 = new NextRequest('http://localhost:3000/api/transactions', {
      method: 'POST',
      body: JSON.stringify({
        customerName: unknownName,
        type: 'CREDIT',
        amountPaise: 25000,
      }),
      headers: { 'content-type': 'application/json' },
    });
    const res1 = await transactionsPost(req1);
    assert.strictEqual(res1.status, 404);
    const data1 = await res1.json();
    assert.strictEqual(data1.success, false);
    assert.match(data1.error, /Customer not found/i);

    // With createIfMissing: true -> 200 and customer is created
    const req2 = new NextRequest('http://localhost:3000/api/transactions', {
      method: 'POST',
      body: JSON.stringify({
        customerName: unknownName,
        createIfMissing: true,
        type: 'CREDIT',
        amountPaise: 25000,
      }),
      headers: { 'content-type': 'application/json' },
    });
    const res2 = await transactionsPost(req2);
    assert.strictEqual(res2.status, 200);
    const data2 = await res2.json();
    assert.strictEqual(data2.success, true);
    assert.strictEqual(data2.data.customer.name, unknownName);
    assert.strictEqual(data2.data.customer.balancePaise, 25000);
  });
});
