import { test, describe } from 'node:test';
import assert from 'node:assert';
import { parseSpeechIntent } from '../lib/intent-parser';
import { Customer } from '../lib/types';

const seedCustomers: Customer[] = [
  { id: '1', name: 'Rahul Sharma', balancePaise: 150000, createdAt: '', updatedAt: '' },
  { id: '2', name: 'Ramesh Patel', balancePaise: 230000, createdAt: '', updatedAt: '' },
  { id: '3', name: 'Priya Verma', balancePaise: 75000, createdAt: '', updatedAt: '' },
  { id: '4', name: 'Amit Jain', balancePaise: 320000, createdAt: '', updatedAt: '' },
  { id: '5', name: 'Suresh Gupta', balancePaise: 110000, createdAt: '', updatedAt: '' },
  { id: '6', name: 'Sunita Devi', balancePaise: 45000, createdAt: '', updatedAt: '' },
  { id: '7', name: 'Vikram Singh', balancePaise: 280000, createdAt: '', updatedAt: '' },
  { id: '8', name: 'Pooja Mehra', balancePaise: 90000, createdAt: '', updatedAt: '' },
  { id: '9', name: 'Deepak Chawla', balancePaise: 175000, createdAt: '', updatedAt: '' },
  { id: '10', name: 'Neha Agarwal', balancePaise: 35000, createdAt: '', updatedAt: '' },
];

describe('Stage 0: Intent & Number Parser Test Suite', () => {
  test('"Rahul ko paanch sau rupaye udhaar de do" -> ADD_CREDIT, Rahul Sharma, 500', () => {
    const res = parseSpeechIntent('Rahul ko paanch sau rupaye udhaar de do', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.customerName, 'Rahul Sharma');
    assert.strictEqual(res.amount, 500);
  });

  test('"Suresh ko ek hazaar rupaye udhaar de diya" -> ADD_CREDIT, Suresh Gupta, 1000', () => {
    const res = parseSpeechIntent('Suresh ko ek hazaar rupaye udhaar de diya', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.customerName, 'Suresh Gupta');
    assert.strictEqual(res.amount, 1000);
  });

  test('"Suresh ko do hazaar rupaye udhaar de diya" -> ADD_CREDIT, Suresh Gupta, 2000', () => {
    const res = parseSpeechIntent('Suresh ko do hazaar rupaye udhaar de diya', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.customerName, 'Suresh Gupta');
    assert.strictEqual(res.amount, 2000);
  });

  test('"Rahul ko 5 hazaar ka udhaar" -> ADD_CREDIT, Rahul Sharma, 5000', () => {
    const res = parseSpeechIntent('Rahul ko 5 hazaar ka udhaar', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.customerName, 'Rahul Sharma');
    assert.strictEqual(res.amount, 5000);
  });

  test('"Rahul ko 5 sau udhaar" -> 500', () => {
    const res = parseSpeechIntent('Rahul ko 5 sau udhaar', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.amount, 500);
  });

  test('"Rahul ko 2 lakh udhaar" -> 200000', () => {
    const res = parseSpeechIntent('Rahul ko 2 lakh udhaar', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.amount, 200000);
  });

  test('"Rahul ko ek sau pachas rupaye udhaar" -> 150', () => {
    const res = parseSpeechIntent('Rahul ko ek sau pachas rupaye udhaar', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.amount, 150);
  });

  test('"Rahul ko saadhe paanch sau udhaar" -> 550', () => {
    const res = parseSpeechIntent('Rahul ko saadhe paanch sau udhaar', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.amount, 550);
  });

  test('"Neha ne saadhe teen sau diye" -> RECORD_PAYMENT, Neha Agarwal, 350', () => {
    const res = parseSpeechIntent('Neha ne saadhe teen sau diye', seedCustomers);
    assert.strictEqual(res.intent, 'RECORD_PAYMENT');
    assert.strictEqual(res.customerName, 'Neha Agarwal');
    assert.strictEqual(res.amount, 350);
  });

  test('"Pooja ko 250.50 rupaye udhaar" -> ADD_CREDIT, Pooja Mehra, 250.5', () => {
    const res = parseSpeechIntent('Pooja ko 250.50 rupaye udhaar', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.customerName, 'Pooja Mehra');
    assert.strictEqual(res.amount, 250.5);
  });

  test('"Pooja ko 1,200 udhaar" -> 1200', () => {
    const res = parseSpeechIntent('Pooja ko 1,200 udhaar', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.amount, 1200);
  });

  test('"Dedh hazaar rupaye add kar do" -> ADD_CREDIT, no customer (must ask who), 1500', () => {
    const res = parseSpeechIntent('Dedh hazaar rupaye add kar do', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.ok(!res.customerName, 'Should have no customer');
    assert.strictEqual(res.amount, 1500);
    assert.strictEqual(res.requiresConfirmation, false, 'Must ask who before confirmation');
    assert.ok(res.clarificationPrompt, 'Must have clarification prompt');
  });

  test('"Rahul ko dhai sau rupaye udhaar" -> 250', () => {
    const res = parseSpeechIntent('Rahul ko dhai sau rupaye udhaar', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.amount, 250);
  });

  test('"Priya paid 300 rupees" -> RECORD_PAYMENT, Priya Verma, 300', () => {
    const res = parseSpeechIntent('Priya paid 300 rupees', seedCustomers);
    assert.strictEqual(res.intent, 'RECORD_PAYMENT');
    assert.strictEqual(res.customerName, 'Priya Verma');
    assert.strictEqual(res.amount, 300);
  });

  test('"Ramesh ne 1000 diye" -> RECORD_PAYMENT', () => {
    const res = parseSpeechIntent('Ramesh ne 1000 diye', seedCustomers);
    assert.strictEqual(res.intent, 'RECORD_PAYMENT');
    assert.strictEqual(res.customerName, 'Ramesh Patel');
    assert.strictEqual(res.amount, 1000);
  });

  test('"Rahul ne 500 diye" -> RECORD_PAYMENT', () => {
    const res = parseSpeechIntent('Rahul ne 500 diye', seedCustomers);
    assert.strictEqual(res.intent, 'RECORD_PAYMENT');
    assert.strictEqual(res.customerName, 'Rahul Sharma');
    assert.strictEqual(res.amount, 500);
  });

  test('"Rahul se 500 mile" -> RECORD_PAYMENT', () => {
    const res = parseSpeechIntent('Rahul se 500 mile', seedCustomers);
    assert.strictEqual(res.intent, 'RECORD_PAYMENT');
    assert.strictEqual(res.customerName, 'Rahul Sharma');
    assert.strictEqual(res.amount, 500);
  });

  test('"Rahul ko 500 diye" -> ADD_CREDIT', () => {
    const res = parseSpeechIntent('Rahul ko 500 diye', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.customerName, 'Rahul Sharma');
    assert.strictEqual(res.amount, 500);
  });

  test('"Rahul ne 500 wapas nahi kiye" -> NOT a payment; must ask a clarifying question', () => {
    const res = parseSpeechIntent('Rahul ne 500 wapas nahi kiye', seedCustomers);
    assert.notStrictEqual(res.intent, 'RECORD_PAYMENT');
    assert.strictEqual(res.requiresConfirmation, false);
    assert.ok(res.clarificationPrompt, 'Must ask clarifying question');
  });

  test('"Rahul ko 500 udhaar nahi dena" -> NOT a credit; must ask a clarifying question', () => {
    const res = parseSpeechIntent('Rahul ko 500 udhaar nahi dena', seedCustomers);
    assert.notStrictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.requiresConfirmation, false);
    assert.ok(res.clarificationPrompt, 'Must ask clarifying question');
  });

  test('"Sunita ko 100 aur Amit ko 200 udhaar" -> must NOT auto-pick one; ask one entry at a time', () => {
    const res = parseSpeechIntent('Sunita ko 100 aur Amit ko 200 udhaar', seedCustomers);
    assert.strictEqual(res.requiresConfirmation, false, 'Must not confirm multi-target entry');
    assert.ok(res.clarificationPrompt, 'Must ask to say one entry at a time');
  });

  test('"राहुल को ५०० रुपये उधार दिए" -> ADD_CREDIT, Rahul Sharma, 500', () => {
    const res = parseSpeechIntent('राहुल को ५०० रुपये उधार दिए', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.customerName, 'Rahul Sharma');
    assert.strictEqual(res.amount, 500);
  });

  test('"प्रिया ने 200 रुपये वापस किए" -> RECORD_PAYMENT, Priya Verma, 200', () => {
    const res = parseSpeechIntent('प्रिया ने 200 रुपये वापस किए', seedCustomers);
    assert.strictEqual(res.intent, 'RECORD_PAYMENT');
    assert.strictEqual(res.customerName, 'Priya Verma');
    assert.strictEqual(res.amount, 200);
  });

  test('"Priya ka hisab batao" -> CHECK_BALANCE, Priya Verma', () => {
    const res = parseSpeechIntent('Priya ka hisab batao', seedCustomers);
    assert.strictEqual(res.intent, 'CHECK_BALANCE');
    assert.strictEqual(res.customerName, 'Priya Verma');
  });

  test('"Rahul ka kitna udhaar baaki hai" -> CHECK_BALANCE, Rahul Sharma', () => {
    const res = parseSpeechIntent('Rahul ka kitna udhaar baaki hai', seedCustomers);
    assert.strictEqual(res.intent, 'CHECK_BALANCE');
    assert.strictEqual(res.customerName, 'Rahul Sharma');
  });

  test('"Sabse zyada udhaar kiska hai" -> TOP_DEBTOR', () => {
    const res = parseSpeechIntent('Sabse zyada udhaar kiska hai', seedCustomers);
    assert.strictEqual(res.intent, 'TOP_DEBTOR');
  });

  test('"Mohan ko 400 udhaar de diya" -> ADD_CREDIT, new customer "Mohan", 400', () => {
    const res = parseSpeechIntent('Mohan ko 400 udhaar de diya', seedCustomers);
    assert.strictEqual(res.intent, 'ADD_CREDIT');
    assert.strictEqual(res.customerName, 'Mohan');
    assert.strictEqual(res.amount, 400);
  });

  describe('Confirmation-state cases', () => {
    test('"haan kar do" -> CONFIRM', () => {
      const res = parseSpeechIntent('haan kar do', seedCustomers);
      assert.strictEqual(res.intent, 'CONFIRM');
    });

    test('"700 kar do" -> UPDATE_AMOUNT 700', () => {
      const res = parseSpeechIntent('700 kar do', seedCustomers);
      assert.strictEqual(res.intent, 'UPDATE_AMOUNT');
      assert.strictEqual(res.amount, 700);
    });

    test('"saat sau kar do" -> UPDATE_AMOUNT 700', () => {
      const res = parseSpeechIntent('saat sau kar do', seedCustomers);
      assert.strictEqual(res.intent, 'UPDATE_AMOUNT');
      assert.strictEqual(res.amount, 700);
    });

    test('"nahi nahi, 700 kar do" -> UPDATE_AMOUNT 700 (NOT CANCEL)', () => {
      const res = parseSpeechIntent('nahi nahi, 700 kar do', seedCustomers);
      assert.strictEqual(res.intent, 'UPDATE_AMOUNT');
      assert.strictEqual(res.amount, 700);
    });

    test('"Haan Rahul ko 500 udhaar" -> must NOT be treated as a bare CONFIRM', () => {
      const res = parseSpeechIntent('Haan Rahul ko 500 udhaar', seedCustomers);
      assert.notStrictEqual(res.intent, 'CONFIRM');
    });
  });
});
