const http = require('http');

const BASE_URL = 'http://localhost:3005';

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const reqOptions = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    };

    const req = http.request(url, reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- STARTING DUKAANSAATHI SYSTEM VERIFICATION ---\n');
  let passed = 0;
  let total = 0;

  function assert(condition, testName) {
    total++;
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      process.exitCode = 1;
    }
  }

  // 1. Reset Demo Data baseline
  console.log('1. Testing Demo Data Reset');
  const resetRes = await request('/api/reset-demo', { method: 'POST' });
  assert(resetRes.body.success === true, 'Reset demo data succeeds');

  // 2. Intent Parsing: Add Credit to Rahul
  console.log('\n2. Testing Voice Intent: Add ₹500 Credit to Rahul');
  const creditIntent = await request('/api/parse-intent', {
    method: 'POST',
    body: { speech: 'Rahul ko 500 rupaye ka udhaar de diya' },
  });
  assert(creditIntent.body.data.intent === 'ADD_CREDIT', 'Extracted intent ADD_CREDIT');
  assert(creditIntent.body.data.customerName === 'Rahul Sharma', 'Extracted customer Rahul Sharma');
  assert(creditIntent.body.data.amount === 500, 'Extracted amount 500');
  assert(creditIntent.body.data.requiresConfirmation === true, 'Requires confirmation flag set to true');

  // 3. Scenario A: Execute ₹500 Credit to Rahul
  console.log('\n3. Scenario A: Execute ₹500 Credit to Rahul');
  const rahulBefore = (await request('/api/customers')).body.data.find(c => c.name === 'Rahul Sharma');
  const initialRahulBal = rahulBefore.balancePaise;

  const creditTx = await request('/api/transactions', {
    method: 'POST',
    body: {
      customerId: rahulBefore.id,
      customerName: rahulBefore.name,
      type: 'CREDIT',
      amountPaise: 50000,
      description: 'Voice Udhaar: Atta & Mustard Oil',
      idempotencyKey: 'test-idemp-001',
    },
  });
  assert(creditTx.body.success === true, 'Credit transaction created successfully');
  assert(creditTx.body.data.customer.balancePaise === initialRahulBal + 50000, 'Rahul balance increased by exactly 50000 paise (₹500)');

  // 4. Scenario J: Duplicate confirmation prevention (Idempotency)
  console.log('\n4. Scenario J: Prevent Duplicate Transactions on repeated confirmation');
  const duplicateTx = await request('/api/transactions', {
    method: 'POST',
    body: {
      customerId: rahulBefore.id,
      customerName: rahulBefore.name,
      type: 'CREDIT',
      amountPaise: 50000,
      description: 'Voice Udhaar: Atta & Mustard Oil',
      idempotencyKey: 'test-idemp-001', // SAME KEY!
    },
  });
  assert(duplicateTx.body.data.isDuplicate === true, 'Duplicate transaction correctly detected');
  assert(duplicateTx.body.data.customer.balancePaise === initialRahulBal + 50000, 'Customer balance not doubled on repeat');

  // 5. Scenario B: Record ₹200 repayment (Priya ne 200 wapas kar diye)
  console.log('\n5. Scenario B: Record ₹200 repayment from Priya');
  const priyaBefore = (await request('/api/customers')).body.data.find(c => c.name.includes('Priya'));
  const priyaBalBefore = priyaBefore.balancePaise;

  const repaymentTx = await request('/api/transactions', {
    method: 'POST',
    body: {
      customerId: priyaBefore.id,
      customerName: priyaBefore.name,
      type: 'PAYMENT',
      amountPaise: 20000,
      description: 'Cash repayment received',
      idempotencyKey: 'test-idemp-002',
    },
  });
  assert(repaymentTx.body.success === true, 'Repayment transaction recorded successfully');
  assert(repaymentTx.body.data.customer.balancePaise === priyaBalBefore - 20000, 'Priya balance decreased by exactly 20000 paise (₹200)');

  // 6. Scenario C: Query customer balance via voice
  console.log('\n6. Scenario C: Query customer balance via voice');
  const balQuery = await request('/api/parse-intent', {
    method: 'POST',
    body: { speech: 'Rahul ka kitna udhaar baaki hai?' },
  });
  assert(balQuery.body.data.intent === 'CHECK_BALANCE', 'Recognized CHECK_BALANCE intent');
  assert(balQuery.body.data.matchedCustomer.name === 'Rahul Sharma', 'Matched Rahul Sharma customer');
  assert(balQuery.body.data.proposedReply.includes('Rahul Sharma'), 'Spoken reply includes customer balance');

  // 7. Scenario D: Record transaction with an unknown/new customer
  console.log('\n7. Scenario D: Record transaction with new customer "Mukesh Kumar"');
  const newCustTx = await request('/api/transactions', {
    method: 'POST',
    body: {
      customerName: 'Mukesh Kumar',
      type: 'CREDIT',
      amountPaise: 35000,
      description: 'First udhaar for new customer',
      idempotencyKey: 'test-idemp-003',
    },
  });
  assert(newCustTx.body.success === true, 'New customer created and transaction recorded');
  assert(newCustTx.body.data.customer.name === 'Mukesh Kumar', 'Customer name is Mukesh Kumar');
  assert(newCustTx.body.data.customer.balancePaise === 35000, 'New customer balance initialized to ₹350');

  // 8. Scenario E: Speak unclear amount and verify clarification is requested
  console.log('\n8. Scenario E: Voice command without amount');
  const noAmountIntent = await request('/api/parse-intent', {
    method: 'POST',
    body: { speech: 'Rahul ko udhaar de diya' },
  });
  assert(noAmountIntent.body.data.clarificationPrompt !== undefined, 'Clarification prompt generated when amount is missing');

  // 9. Scenario F: Top Debtor Query
  console.log('\n9. Scenario: Top debtor voice inquiry');
  const topDebtorQuery = await request('/api/parse-intent', {
    method: 'POST',
    body: { speech: 'Sabse zyada udhaar kis customer ka hai?' },
  });
  assert(topDebtorQuery.body.data.intent === 'TOP_DEBTOR', 'Recognized TOP_DEBTOR intent');
  assert(topDebtorQuery.body.data.proposedReply.includes('Amit Jain'), 'Identified Amit Jain as top debtor');

  // 10. Scenario G: Data persistence check
  console.log('\n10. Scenario G: Verify Ledger Persistence in Storage');
  const ledgerRes = await request('/api/transactions?limit=10');
  const mukeshTxInLedger = ledgerRes.body.data.find(t => t.customerName === 'Mukesh Kumar');
  assert(mukeshTxInLedger !== undefined, 'New transaction persists in the transaction ledger');

  console.log(`\n========================================`);
  console.log(`VERIFICATION SUMMARY: ${passed} / ${total} tests PASSED!`);
  console.log(`========================================\n`);
}

runTests().catch(console.error);
