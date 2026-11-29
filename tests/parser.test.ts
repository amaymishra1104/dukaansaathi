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

  test('"Deepak ka hisab dikhao" -> CHECK_BALANCE, Deepak Chawla', () => {
    const res = parseSpeechIntent('Deepak ka hisab dikhao', seedCustomers);
    assert.strictEqual(res.intent, 'CHECK_BALANCE');
    assert.strictEqual(res.customerName, 'Deepak Chawla');
  });

  test('"Deepak ka hisab batao" -> CHECK_BALANCE, Deepak Chawla', () => {
    const res = parseSpeechIntent('Deepak ka hisab batao', seedCustomers);
    assert.strictEqual(res.intent, 'CHECK_BALANCE');
    assert.strictEqual(res.customerName, 'Deepak Chawla');
  });

  test('"अमित का हिसाब बताओ" -> CHECK_BALANCE, Amit Jain', () => {
    const res = parseSpeechIntent('अमित का हिसाब बताओ', seedCustomers);
    assert.strictEqual(res.intent, 'CHECK_BALANCE');
    assert.strictEqual(res.customerName, 'Amit Jain');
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

  test('Multiple matching customers returns ambiguity question', () => {
    const multiCustomers: Customer[] = [
      ...seedCustomers,
      { id: '11', name: 'Rahul Verma', balancePaise: 0, createdAt: '', updatedAt: '' },
    ];
    const res = parseSpeechIntent('Rahul ko 500 udhaar', multiCustomers);
    assert.strictEqual(res.requiresConfirmation, false);
    assert.ok(res.clarificationPrompt?.includes('Rahul Sharma ya Rahul Verma'));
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

  describe('Number-word safety and table-driven tests', () => {
    test('"dus hazaar" produces 10000', () => {
      const res = parseSpeechIntent('Rahul ko dus hazaar udhaar', seedCustomers);
      assert.strictEqual(res.amount, 10000);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
    });

    test('"chaar sau" produces 400', () => {
      const res = parseSpeechIntent('Rahul ko chaar sau udhaar', seedCustomers);
      assert.strictEqual(res.amount, 400);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
    });

    test('"bis sau" produces 2000', () => {
      const res = parseSpeechIntent('Rahul ko bis sau udhaar', seedCustomers);
      assert.strictEqual(res.amount, 2000);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
    });

    test('Unrecognised word before multiplier returns clarifying question and no amount', () => {
      const res1 = parseSpeechIntent('Rahul ko unknown sau udhaar', seedCustomers);
      assert.ok(!res1.amount, 'Should not extract amount for unknown sau');
      assert.strictEqual(res1.requiresConfirmation, false);
      assert.ok(res1.clarificationPrompt);

      const res2 = parseSpeechIntent('Rahul ko foobar hazaar udhaar', seedCustomers);
      assert.ok(!res2.amount, 'Should not extract amount for foobar hazaar');
      assert.strictEqual(res2.requiresConfirmation, false);
      assert.ok(res2.clarificationPrompt);
    });

    test('Table-driven test over all 1-99 words x ["sau", "hazaar"]: exact amount or clarifying question, never wrong amount', () => {
      const HINDI_WORDS_1_TO_99: Record<number, string[]> = {
        1: ['ek'], 2: ['do'], 3: ['teen'], 4: ['chaar', 'char'], 5: ['paanch'],
        6: ['chhe', 'chhah', 'che'], 7: ['saat'], 8: ['aath', 'aat'], 9: ['nau'], 10: ['das', 'dus'],
        11: ['gyarah'], 12: ['barah', 'baarah'], 13: ['terah'], 14: ['chaudah'], 15: ['pandrah'],
        16: ['solah'], 17: ['satrah'], 18: ['atharah'], 19: ['unnis'], 20: ['bees', 'bis'],
        21: ['ikkis'], 22: ['bais'], 23: ['teis'], 24: ['chaubis'], 25: ['pachis', 'pachees', 'pachchis'],
        26: ['chabbis'], 27: ['sattais'], 28: ['athais'], 29: ['untis'], 30: ['tees', 'tis'],
        31: ['iktis'], 32: ['battis'], 33: ['tentis'], 34: ['chautis'], 35: ['paintis'],
        36: ['chattis'], 37: ['saintis'], 38: ['adhtis'], 39: ['untalis'], 40: ['chalis', 'chaalis'],
        41: ['iktalis'], 42: ['bayalis'], 43: ['tetalis'], 44: ['chaualis'], 45: ['paintalis'],
        46: ['chhiyalis'], 47: ['saintalis'], 48: ['adhtalis'], 49: ['unchas'], 50: ['pachas', 'pachaas'],
        51: ['ikyawan'], 52: ['bawan'], 53: ['tirpan'], 54: ['chaunwan'], 55: ['pachpan'],
        56: ['chhappan'], 57: ['sattawan'], 58: ['athaunwan'], 59: ['unsath'], 60: ['saath'],
        61: ['iksath'], 62: ['basath'], 63: ['tirsath'], 64: ['chausath'], 65: ['painsath'],
        66: ['chiyasath'], 67: ['sadsath'], 68: ['arhsath'], 69: ['unhattar'], 70: ['sattar'],
        71: ['ikhattar'], 72: ['bahattar'], 73: ['tihattar'], 74: ['chauhattar'], 75: ['pachhattar'],
        76: ['chhihattar'], 77: ['satattar'], 78: ['athattar'], 79: ['unasi'], 80: ['assi'],
        81: ['ikyasi'], 82: ['bayasi'], 83: ['tirasi'], 84: ['chaurasi'], 85: ['pachasi'],
        86: ['chhiyasi'], 87: ['sattasi'], 88: ['athasi'], 89: ['nawasi'], 90: ['nabbe'],
        91: ['ikyanwe'], 92: ['banwe'], 93: ['tiranwe'], 94: ['chauranwe'], 95: ['pachanwe'],
        96: ['chhiyanwe'], 97: ['sattanwe'], 98: ['athanwe'], 99: ['ninyanwe'],
      };

      const multipliers: Array<{ word: string; factor: number }> = [
        { word: 'sau', factor: 100 },
        { word: 'hazaar', factor: 1000 },
      ];

      let countTested = 0;
      for (let n = 1; n <= 99; n++) {
        const variants = HINDI_WORDS_1_TO_99[n] || [];
        for (const word of variants) {
          for (const mult of multipliers) {
            countTested++;
            const expectedAmount = n * mult.factor;
            const phrase = `Rahul ko ${word} ${mult.word} udhaar de do`;
            const res = parseSpeechIntent(phrase, seedCustomers);

            // Must produce the exact amount OR a clarifying question; NEVER a different amount
            if (res.amount !== null && res.amount !== undefined) {
              assert.strictEqual(
                res.amount,
                expectedAmount,
                `For phrase "${phrase}", got amount ${res.amount}, expected ${expectedAmount}`
              );
              assert.strictEqual(res.intent, 'ADD_CREDIT');
            } else {
              assert.strictEqual(res.requiresConfirmation, false);
              assert.ok(res.clarificationPrompt);
            }
          }
        }
      }
      assert.ok(countTested >= 198, `Tested at least 198 combinations (actual: ${countTested})`);
    });

    test('"Rahul 500" (no verb) asks whether credit or payment rather than guessing', () => {
      const res = parseSpeechIntent('Rahul 500', seedCustomers);
      assert.strictEqual(res.intent, 'UNKNOWN');
      assert.strictEqual(res.requiresConfirmation, false);
      assert.strictEqual(
        res.clarificationPrompt,
        'Rahul ko udhaar likhna hai ya Rahul ne jama kiye?'
      );
    });
  });

  describe('Natural phrasing improvements & safety guards', () => {
    test('"Add 800 rupees to Amit account" -> ADD_CREDIT, Amit Jain, 800', () => {
      const res = parseSpeechIntent('Add 800 rupees to Amit account', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.customerName, 'Amit Jain');
      assert.strictEqual(res.amount, 800);
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Add five hundred rupees to Rahul" -> ADD_CREDIT, Rahul Sharma, 500', () => {
      const res = parseSpeechIntent('Add five hundred rupees to Rahul', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.amount, 500);
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Amit ke account mein 700 add karo" -> ADD_CREDIT, Amit Jain, 700', () => {
      const res = parseSpeechIntent('Amit ke account mein 700 add karo', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.customerName, 'Amit Jain');
      assert.strictEqual(res.amount, 700);
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul ke khate mein 300 jod do" -> ADD_CREDIT, Rahul Sharma, 300', () => {
      const res = parseSpeechIntent('Rahul ke khate mein 300 jod do', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.amount, 300);
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul ne 400 dia" -> RECORD_PAYMENT, Rahul Sharma, 400', () => {
      const res = parseSpeechIntent('Rahul ne 400 dia', seedCustomers);
      assert.strictEqual(res.intent, 'RECORD_PAYMENT');
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.amount, 400);
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul ne 400 de di" -> RECORD_PAYMENT, Rahul Sharma, 400', () => {
      const res = parseSpeechIntent('Rahul ne 400 de di', seedCustomers);
      assert.strictEqual(res.intent, 'RECORD_PAYMENT');
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.amount, 400);
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Rahul owes me 600" -> ADD_CREDIT, Rahul Sharma, 600', () => {
      const res = parseSpeechIntent('Rahul owes me 600', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.customerName, 'Rahul Sharma');
      assert.strictEqual(res.amount, 600);
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('"Sunita ko do sau aur pachas udhaar" -> ADD_CREDIT, Sunita Devi, 250', () => {
      const res = parseSpeechIntent('Sunita ko do sau aur pachas udhaar', seedCustomers);
      assert.strictEqual(res.intent, 'ADD_CREDIT');
      assert.strictEqual(res.customerName, 'Sunita Devi');
      assert.strictEqual(res.amount, 250);
      assert.strictEqual(res.requiresConfirmation, true);
    });

    test('Keep asking, not acting on verbless and ambiguous multi-amount commands', () => {
      // 1. "Rahul 500"
      const res1 = parseSpeechIntent('Rahul 500', seedCustomers);
      assert.strictEqual(res1.intent, 'UNKNOWN');
      assert.strictEqual(res1.requiresConfirmation, false);
      assert.strictEqual(res1.clarificationPrompt, 'Rahul ko udhaar likhna hai ya Rahul ne jama kiye?');

      // 2. "Rahul ko 1000 udhaar 500 nahi"
      const res2 = parseSpeechIntent('Rahul ko 1000 udhaar 500 nahi', seedCustomers);
      assert.strictEqual(res2.intent, 'UNKNOWN');
      assert.strictEqual(res2.requiresConfirmation, false);
      assert.ok(res2.clarificationPrompt, 'Must ask a clarifying question');

      // 3. "Sunita ne kal 500 liye the aaj 200 wapas kiye"
      const res3 = parseSpeechIntent('Sunita ne kal 500 liye the aaj 200 wapas kiye', seedCustomers);
      assert.strictEqual(res3.intent, 'UNKNOWN');
      assert.strictEqual(res3.requiresConfirmation, false);
      assert.ok(res3.clarificationPrompt, 'Must ask a clarifying question');
    });
  });
});
