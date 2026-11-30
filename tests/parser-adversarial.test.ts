import { test, describe } from 'node:test';
import assert from 'node:assert';
import './setup';
import { parseSpeechIntent, numberToHindiWords } from '../lib/intent-parser';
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

  // 7. "do" (give vs. two) ambiguity and safety tests
  describe('7. "do" (give vs. two) ambiguity invariants', () => {
    test('"Rahul ko de do do sau rupaye udhaar" -> ADD_CREDIT 200', () => {
      const res = parseSpeechIntent('Rahul ko de do do sau rupaye udhaar', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 200);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul ko udhaar de do do sau" -> ADD_CREDIT 200', () => {
      const res = parseSpeechIntent('Rahul ko udhaar de do do sau', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 200);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul ko udhaar do 300" -> ADD_CREDIT 300', () => {
      const res = parseSpeechIntent('Rahul ko udhaar do 300', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 300);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul ko 300 udhaar do" -> ADD_CREDIT 300', () => {
      const res = parseSpeechIntent('Rahul ko 300 udhaar do', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 300);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul ko do udhaar de do" -> ask what amount (do not record 2)', () => {
      const res = parseSpeechIntent('Rahul ko do udhaar de do', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, undefined, 'Must not record amount 2');
      assert.strictEqual(res.requiresConfirmation, false, 'Must not allow confirmation without clear amount');
      assert.ok(res.clarificationPrompt, 'Must ask clarifying question for amount');
      assert.match(res.clarificationPrompt, /kitne rupaye/i);
    });

    test('"Rahul ko do sau rupaye udhaar de do" -> 200 (keep)', () => {
      const res = parseSpeechIntent('Rahul ko do sau rupaye udhaar de do', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 200);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul ko do rupaye udhaar de do" -> 2 (keep)', () => {
      const res = parseSpeechIntent('Rahul ko do rupaye udhaar de do', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 2);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"राहुल को दे दो दो सौ रुपये उधार" -> Devanagari ADD_CREDIT 200', () => {
      const res = parseSpeechIntent('राहुल को दे दो दो सौ रुपये उधार', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 200);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"राहुल को दो उधार दे दो" -> Devanagari ask what amount (do not record 2)', () => {
      const res = parseSpeechIntent('राहुल को दो उधार दे दो', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, undefined);
      assert.strictEqual(res.requiresConfirmation, false);
      assert.ok(res.clarificationPrompt);
    });
  });

  // 8. Property-style test: generated amounts across 1 to 9,999 (words & digits)
  describe('8. Property-style test over amounts 1 to 9,999 in Roman number words and digits', () => {
    test('asserts parsed amount is exact or parser asks a question, never a different amount', () => {
      const testAmounts = new Set<number>();

      // 1 to 100 complete
      for (let i = 1; i <= 100; i++) {
        testAmounts.add(i);
      }

      // Numbers ending in 2 (102, 202, ... 992)
      for (let i = 102; i <= 1000; i += 10) {
        testAmounts.add(i);
      }

      // Hundreds and 50s
      for (let i = 150; i <= 9900; i += 50) {
        testAmounts.add(i);
      }

      // Thousands and compound thousands
      for (let th = 1000; th <= 9000; th += 1000) {
        testAmounts.add(th);
        testAmounts.add(th + 2);
        testAmounts.add(th + 12);
        testAmounts.add(th + 20);
        testAmounts.add(th + 22);
        testAmounts.add(th + 200);
        testAmounts.add(th + 250);
        testAmounts.add(th + 500);
      }

      // Diverse sample across the entire 1..9999 space
      for (let i = 1; i <= 9999; i += 43) {
        testAmounts.add(i);
      }
      testAmounts.add(9999);

      for (const amount of testAmounts) {
        // Test 1: Digits with "rupaye udhaar de do"
        const phraseDigits = `Rahul ko ${amount} rupaye udhaar de do`;
        const resDigits = parseSpeechIntent(phraseDigits, seedCustomers);
        if (resDigits.amount !== undefined && resDigits.amount !== null) {
          assert.strictEqual(
            resDigits.amount,
            amount,
            `Digits phrase "${phraseDigits}" parsed wrong amount: got ${resDigits.amount}, expected ${amount}`
          );
        } else {
          assert.strictEqual(
            resDigits.requiresConfirmation,
            false,
            `Digits phrase "${phraseDigits}" without amount must ask a question (requiresConfirmation must be false)`
          );
        }

        // Test 2: Digits with "udhaar"
        const phraseDigitsShort = `Rahul ko ${amount} udhaar`;
        const resDigitsShort = parseSpeechIntent(phraseDigitsShort, seedCustomers);
        if (resDigitsShort.amount !== undefined && resDigitsShort.amount !== null) {
          assert.strictEqual(
            resDigitsShort.amount,
            amount,
            `Short digits phrase "${phraseDigitsShort}" parsed wrong amount: got ${resDigitsShort.amount}, expected ${amount}`
          );
        } else {
          assert.strictEqual(
            resDigitsShort.requiresConfirmation,
            false,
            `Short digits phrase "${phraseDigitsShort}" without amount must ask a question`
          );
        }

        // Test 3: Roman number words with "rupaye udhaar de do"
        const words = numberToHindiWords(amount);
        const phraseWords = `Rahul ko ${words} rupaye udhaar de do`;
        const resWords = parseSpeechIntent(phraseWords, seedCustomers);
        if (resWords.amount !== undefined && resWords.amount !== null) {
          assert.strictEqual(
            resWords.amount,
            amount,
            `Words phrase "${phraseWords}" parsed wrong amount: got ${resWords.amount}, expected ${amount}`
          );
        } else {
          assert.strictEqual(
            resWords.requiresConfirmation,
            false,
            `Words phrase "${phraseWords}" without amount must ask a question`
          );
        }

        // Test 4: Roman number words with "udhaar de do"
        const phraseWordsDe = `Rahul ko ${words} udhaar de do`;
        const resWordsDe = parseSpeechIntent(phraseWordsDe, seedCustomers);
        if (resWordsDe.amount !== undefined && resWordsDe.amount !== null) {
          assert.strictEqual(
            resWordsDe.amount,
            amount,
            `Words phrase "${phraseWordsDe}" parsed wrong amount: got ${resWordsDe.amount}, expected ${amount}`
          );
        } else {
          assert.strictEqual(
            resWordsDe.requiresConfirmation,
            false,
            `Words phrase "${phraseWordsDe}" without amount must ask a question`
          );
        }

        // Test 5: Double phrase repeat (speech-recognition stutter/repeat) must NEVER return sum
        const phraseDouble = `${phraseDigits} ${phraseDigits}`;
        const resDouble = parseSpeechIntent(phraseDouble, seedCustomers);
        assert.notStrictEqual(
          resDouble.amount,
          amount * 2,
          `Repeated phrase "${phraseDouble}" must NEVER return sum ${amount * 2}`
        );
        assert.strictEqual(
          resDouble.requiresConfirmation,
          false,
          `Repeated phrase "${phraseDouble}" must require clarification, not direct confirmation`
        );
      }
    });
  });

  // 9. Adjacent amount spans with no conjunction (speech repeat vs. valid continuation)
  describe('9. Adjacent amount spans with no conjunction must never be summed', () => {
    test('"Rahul ko 500 500 udhaar" -> asks clarification, never returns 1000', () => {
      const res = parseSpeechIntent('Rahul ko 500 500 udhaar', seedCustomers);
      assert.notStrictEqual(res.amount, 1000, 'Must never sum adjacent 500 500 to 1000');
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.strictEqual(res.clarificationPrompt, 'Kul kitna: 500 ya 1000?');
    });

    test('"Rahul ko paanch sau paanch sau udhaar" -> asks clarification, never returns 1000', () => {
      const res = parseSpeechIntent('Rahul ko paanch sau paanch sau udhaar', seedCustomers);
      assert.notStrictEqual(res.amount, 1000, 'Must never sum paanch sau paanch sau to 1000');
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.strictEqual(res.clarificationPrompt, 'Kul kitna: 500 ya 1000?');
    });

    test('"Rahul ko ek hazaar ek hazaar udhaar" -> asks clarification, never returns 2000', () => {
      const res = parseSpeechIntent('Rahul ko ek hazaar ek hazaar udhaar', seedCustomers);
      assert.notStrictEqual(res.amount, 2000, 'Must never sum ek hazaar ek hazaar to 2000');
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.strictEqual(res.clarificationPrompt, 'Kul kitna: 1000 ya 2000?');
    });

    test('"Rahul ko do sau do sau udhaar" -> asks clarification, never returns 400', () => {
      const res = parseSpeechIntent('Rahul ko do sau do sau udhaar', seedCustomers);
      assert.notStrictEqual(res.amount, 400, 'Must never sum do sau do sau to 400');
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.strictEqual(res.clarificationPrompt, 'Kul kitna: 200 ya 400?');
    });

    test('Keep working: "Rahul ko do hazaar paanch sau udhaar" -> ADD_CREDIT 2500', () => {
      const res = parseSpeechIntent('Rahul ko do hazaar paanch sau udhaar', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 2500);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('Keep working: "Rahul ko ek sau do udhaar" -> ADD_CREDIT 102', () => {
      const res = parseSpeechIntent('Rahul ko ek sau do udhaar', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 102);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('Keep working: "Rahul ko do sau aur pachas udhaar" -> ADD_CREDIT 250', () => {
      const res = parseSpeechIntent('Rahul ko do sau aur pachas udhaar', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.amount, 250);
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('Keep working: "Priya ne do sau do diye" -> RECORD_PAYMENT 202', () => {
      const res = parseSpeechIntent('Priya ne do sau do diye', seedCustomers);
      assert.strictEqual(res.intent, 'RECORD_PAYMENT');
      assert.strictEqual(res.amount, 202);
      assert.strictEqual(res.customerName, 'Priya Verma');
      assert.strictEqual(res.requiresConfirmation, true);
    });
  });
});
