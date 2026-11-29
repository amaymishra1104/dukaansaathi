import { test, describe } from 'node:test';
import assert from 'node:assert';
import './setup';
import { parseSpeechIntent } from '../lib/intent-parser';
import { Customer } from '../lib/types';

const seedCustomers: Customer[] = [
  { id: '1', name: 'Rahul Sharma', aliases: ['राहुल', 'राहुल शर्मा', 'rahul'], balancePaise: 150000, createdAt: '', updatedAt: '' },
  { id: '2', name: 'Ramesh Patel', aliases: ['रमेश', 'रमेश पटेल', 'ramesh'], balancePaise: 230000, createdAt: '', updatedAt: '' },
  { id: '3', name: 'Priya Verma', aliases: ['प्रिया', 'प्रिया वर्मा', 'priya'], balancePaise: 75000, createdAt: '', updatedAt: '' },
  { id: '4', name: 'Amit Jain', aliases: ['अमित', 'अमित जैन', 'amit'], balancePaise: 320000, createdAt: '', updatedAt: '' },
  { id: '5', name: 'Suresh Gupta', aliases: ['सुरेश', 'सुरेश गुप्ता', 'suresh'], balancePaise: 110000, createdAt: '', updatedAt: '' },
  { id: '6', name: 'Sunita Devi', aliases: ['सुनीता', 'सुनीता देवी', 'sunita'], balancePaise: 45000, createdAt: '', updatedAt: '' },
  { id: '7', name: 'Vikram Singh', aliases: ['विक्रम', 'विक्रम सिंह', 'vikram'], balancePaise: 280000, createdAt: '', updatedAt: '' },
  { id: '8', name: 'Pooja Mehra', aliases: ['पूजा', 'पूजा मेहरा', 'pooja', 'puja'], balancePaise: 90000, createdAt: '', updatedAt: '' },
  { id: '9', name: 'Deepak Chawla', aliases: ['दीपक', 'दीपक चावला', 'deepak'], balancePaise: 175000, createdAt: '', updatedAt: '' },
  { id: '10', name: 'Neha Agarwal', aliases: ['नेहा', 'नेहा अग्रवाल', 'neha'], balancePaise: 35000, createdAt: '', updatedAt: '' },
];

describe('Adversarial & Edge Case Parser Test Suite', () => {
  // 1. Additive "aur" continuation vs non-continuation
  describe('1. Additive "aur" rules', () => {
    test('"Sunita ko do sau aur pachas udhaar" combines valid continuation -> ADD_CREDIT 250', () => {
      const res = parseSpeechIntent('Sunita ko do sau aur pachas udhaar', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 250);
      assert.strictEqual(res.requiresConfirmation, true);
      assert.strictEqual(res.customerName, 'Sunita Devi');
    });

    test('"Rahul ko ek hazaar aur paanch sau udhaar" combines valid continuation -> ADD_CREDIT 1500', () => {
      const res = parseSpeechIntent('Rahul ko ek hazaar aur paanch sau udhaar', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 1500);
      assert.strictEqual(res.requiresConfirmation, true);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
    });

    test('"paanch sau aur do sau" returns clarifying question ("Kul kitna: 500 ya 700?")', () => {
      const res = parseSpeechIntent('Rahul ko paanch sau aur do sau udhaar', seedCustomers);
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.strictEqual(res.amount, undefined);
      assert.strictEqual(res.requiresConfirmation, false);
      assert.strictEqual(res.clarificationPrompt, 'Kul kitna: 500 ya 700?');
    });

    test('"100 aur 200" returns clarifying question ("Kul kitna: 100 ya 300?")', () => {
      const res = parseSpeechIntent('Rahul ko 100 aur 200 udhaar', seedCustomers);
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.strictEqual(res.amount, undefined);
      assert.strictEqual(res.requiresConfirmation, false);
      assert.strictEqual(res.clarificationPrompt, 'Kul kitna: 100 ya 300?');
    });
  });

  // 2. Negation across ALL verb forms
  describe('2. Comprehensive Negation Safety', () => {
    test('"Rahul ne 400 dia nahi" asks not writes', () => {
      const res = parseSpeechIntent('Rahul ne 400 dia nahi', seedCustomers);
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.ok(res.clarificationPrompt, 'Must provide clarification prompt');
    });

    test('"Rahul ne 400 de di nahi" asks not writes', () => {
      const res = parseSpeechIntent('Rahul ne 400 de di nahi', seedCustomers);
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.ok(res.clarificationPrompt, 'Must provide clarification prompt');
    });

    test('"Rahul ko 800 add mat karo" asks not writes and must NOT become UPDATE_AMOUNT', () => {
      const res = parseSpeechIntent('Rahul ko 800 add mat karo', seedCustomers);
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.notStrictEqual(res.intent, 'UPDATE_AMOUNT');
      assert.notStrictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.ok(res.clarificationPrompt, 'Must provide clarification prompt');
    });
  });

  // 3. Shopkeeper owes customer liability
  describe('3. Shopkeeper owes customer', () => {
    test('"I owe Rahul 600" returns clarifying question, never ADD_CREDIT', () => {
      const res = parseSpeechIntent('I owe Rahul 600', seedCustomers);
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.notStrictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.ok(res.clarificationPrompt, 'Must ask clarifying question');
      assert.match(res.clarificationPrompt, /Aapko Rahul Sharma ko paise dene hain/i);
    });

    test('"main Rahul ko 600 dena hai" returns clarifying question, never ADD_CREDIT', () => {
      const res = parseSpeechIntent('main Rahul ko 600 dena hai', seedCustomers);
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.notStrictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.ok(res.clarificationPrompt, 'Must ask clarifying question');
      assert.match(res.clarificationPrompt, /Aapko Rahul Sharma ko paise dene hain/i);
    });
  });

  // 4. "Paid 500 to Rahul" vs "Received 500 from Rahul"
  describe('4. Direction disambiguation on English payment phrasing', () => {
    test('"Paid 500 to Rahul" asks who paid whom', () => {
      const res = parseSpeechIntent('Paid 500 to Rahul', seedCustomers);
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.notStrictEqual(res.intent, 'RECORD_PAYMENT');
      assert.notStrictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.match(res.clarificationPrompt || '', /Kisne kisko payment di\? Aapne Rahul Sharma ko diye ya Rahul Sharma ne aapko diye\?/i);
    });

    test('"Received 500 from Rahul" stays a payment -> RECORD_PAYMENT 500', () => {
      const res = parseSpeechIntent('Received 500 from Rahul', seedCustomers);
      assert.strictEqual(res.intent, 'RECORD_PAYMENT');
      assert.strictEqual(res.amount, 500);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });
  });

  // 5. "Rahul owes me nothing"
  describe('5. Zero debt statement', () => {
    test('"Rahul owes me nothing" is CHECK_BALANCE, never ADD_CREDIT', () => {
      const res = parseSpeechIntent('Rahul owes me nothing', seedCustomers);
      assert.strictEqual(res.intent, 'CHECK_BALANCE');
      assert.notStrictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, false);
    });
  });

  // 6. Complete review regression suite asserting both intent and amount
  describe('6. Prior Review Phrases Regression Suite', () => {
    test('"Add 800 rupees to Amit account" -> ADD_CREDIT 800', () => {
      const res = parseSpeechIntent('Add 800 rupees to Amit account', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 800);
      assert.strictEqual(res.customerName, 'Amit Jain');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Add five hundred rupees to Rahul" -> ADD_CREDIT 500', () => {
      const res = parseSpeechIntent('Add five hundred rupees to Rahul', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 500);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Amit ke account mein 700 add karo" -> ADD_CREDIT 700', () => {
      const res = parseSpeechIntent('Amit ke account mein 700 add karo', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 700);
      assert.strictEqual(res.customerName, 'Amit Jain');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul ke khate mein 300 jod do" -> ADD_CREDIT 300', () => {
      const res = parseSpeechIntent('Rahul ke khate mein 300 jod do', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 300);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul ne 400 dia" -> RECORD_PAYMENT 400', () => {
      const res = parseSpeechIntent('Rahul ne 400 dia', seedCustomers);
      assert.strictEqual(res.intent, 'RECORD_PAYMENT');
      assert.strictEqual(res.amount, 400);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul ne 400 de di" -> RECORD_PAYMENT 400', () => {
      const res = parseSpeechIntent('Rahul ne 400 de di', seedCustomers);
      assert.strictEqual(res.intent, 'RECORD_PAYMENT');
      assert.strictEqual(res.amount, 400);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul owes me 600" -> ADD_CREDIT 600', () => {
      const res = parseSpeechIntent('Rahul owes me 600', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 600);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul 500" -> UNKNOWN asking direction', () => {
      const res = parseSpeechIntent('Rahul 500', seedCustomers);
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.strictEqual(res.clarificationPrompt, 'Rahul ko udhaar likhna hai ya Rahul ne jama kiye?');
    });

    test('"Rahul ko 1000 udhaar 500 nahi" -> UNKNOWN asking clarification', () => {
      const res = parseSpeechIntent('Rahul ko 1000 udhaar 500 nahi', seedCustomers);
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.ok(res.clarificationPrompt);
    });

    test('"Sunita ne kal 500 liye the aaj 200 wapas kiye" -> UNKNOWN asking clarification', () => {
      const res = parseSpeechIntent('Sunita ne kal 500 liye the aaj 200 wapas kiye', seedCustomers);
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.ok(res.clarificationPrompt);
    });
  });
});
