import { ParsedIntent, IntentType, Customer } from './types';

// Map of Hindi Devanagari digits to standard digits
const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

// Hindi number words map
const HINDI_NUMBER_WORDS: Record<string, number> = {
  'ek': 1, 'do': 2, 'teen': 3, 'char': 4, 'paanch': 5, 'panch': 5, 'che': 6, 'chhah': 6,
  'saat': 7, 'aath': 8, 'nau': 9, 'das': 10, 'gyarah': 11, 'barah': 12, 'terah': 13,
  'chaudah': 14, 'pandrah': 15, 'solah': 16, 'satrah': 17, 'atharah': 18, 'unnis': 19,
  'bees': 20, 'pachees': 25, 'tees': 30, 'paintis': 35, 'chalis': 40, 'pachas': 50,
  'saath': 60, 'sattar': 70, 'assi': 80, 'nabbe': 90,
  'sau': 100, 'so': 100,
  'dedh': 1.5, 'dhai': 2.5,
  'hazar': 1000, 'hazaar': 1000, 'k': 1000,
  'lakh': 100000, 'laakh': 100000,
  // Hindi script words
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'सात': 7,
  'आठ': 8, 'नौ': 9, 'दस': 10, 'बीस': 20, 'पचास': 50, 'सौ': 100, 'हजार': 1000,
  'लाख': 100000,
};

export function extractNumberFromSpeech(text: string): number | null {
  if (!text) return null;

  // 1. Convert any Devanagari numerals to standard digits
  let cleaned = text.split('').map(ch => DEVANAGARI_DIGITS[ch] || ch).join('');

  // 2. Check for "dedh hazaar" (1500) or "dhai hazaar" (2500)
  if (/\b(dedh|derh|डेढ़)\s*(hazar|hazaar|हजार)/i.test(cleaned)) {
    return 1500;
  }
  if (/\b(dhai|dhayi|ढाई)\s*(hazar|hazaar|हजार)/i.test(cleaned)) {
    return 2500;
  }

  // 3. Match patterns like "500", "₹500", "500rs", "500 rupees", "1200", "1.5k"
  const kMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*k\b/i);
  if (kMatch) {
    return Math.round(parseFloat(kMatch[1]) * 1000);
  }

  // 4. In sentences like "Rahul ka udhaar 500 rupaye tha, ab usne 200 de diye",
  // if payment action is at the end, find the active transaction number
  const dualMatch = cleaned.match(/(?:tha|pehle)[^\d]*(\d+)[^\d]+(?:ab|aur|fir|par|lekin)[^\d]*(\d+)/i);
  if (dualMatch) {
    // The second number is the current delta action!
    return parseInt(dualMatch[2], 10);
  }

  // 5. Look for standard numbers near currency or transaction keywords
  const digitMatches = cleaned.match(/\b\d+(?:,\d+)*(?:\.\d+)?\b/g);
  if (digitMatches && digitMatches.length > 0) {
    // If multiple numbers, prefer the one followed or preceded by rupaye / rs / rupees
    const currencySpecific = cleaned.match(/(\d+)\s*(?:rupaye|rupee|rupees|rs|inr|रुपये|रुपए)/i) ||
                            cleaned.match(/(?:rupaye|rupee|rupees|rs|inr|₹)\s*(\d+)/i);
    if (currencySpecific) {
      return parseInt(currencySpecific[1].replace(/,/g, ''), 10);
    }
    // Otherwise take the first or prominent number
    return parseInt(digitMatches[0].replace(/,/g, ''), 10);
  }

  // 6. Word-based parsing: e.g. "paanch sau" = 5 * 100 = 500, "do hazaar" = 2 * 1000 = 2000
  const words = cleaned.toLowerCase().split(/\s+/);
  for (let i = 0; i < words.length; i++) {
    const w1 = words[i];
    const w2 = words[i + 1];
    if (HINDI_NUMBER_WORDS[w1] && (w2 === 'sau' || w2 === 'so' || w2 === 'सौ')) {
      return HINDI_NUMBER_WORDS[w1] * 100;
    }
    if (HINDI_NUMBER_WORDS[w1] && (w2 === 'hazar' || w2 === 'hazaar' || w2 === 'हजार')) {
      return HINDI_NUMBER_WORDS[w1] * 100;
    }
  }

  // Single word numbers
  for (const word of words) {
    if (HINDI_NUMBER_WORDS[word]) {
      return HINDI_NUMBER_WORDS[word];
    }
  }

  return null;
}

export function extractCustomerName(rawText: string, knownCustomers: Customer[]): {
  customerName?: string;
  matchedCustomer?: Customer;
  isNew: boolean;
} {
  const text = rawText.toLowerCase();

  // 1. First, search against existing known customers (longest name first to avoid partial conflicts)
  const sortedKnown = [...knownCustomers].sort((a, b) => b.name.length - a.name.length);
  for (const cust of sortedKnown) {
    const cName = cust.name.toLowerCase();
    const cFirst = cName.split(' ')[0];

    // Check full name first
    if (new RegExp(`\\b${cName}\\b`, 'i').test(text)) {
      return { customerName: cust.name, matchedCustomer: cust, isNew: false };
    }
    // Check first name if unique or long enough (> 2 letters)
    if (cFirst.length > 2 && new RegExp(`\\b${cFirst}\\b`, 'i').test(text)) {
      return { customerName: cust.name, matchedCustomer: cust, isNew: false };
    }
  }

  // 2. Extract using Hindi grammatical markers:
  // "Rahul ko ...", "Rahul ke account mein ...", "Priya ne ...", "Ramesh se ...", "Rahul ka ..."
  const markerPatterns = [
    /([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)\s+(?:ko|ke\s+account\s+mein|ke\s+khate\s+mein|ne|se|ka|ki|ke)\b/i,
    /(?:udhaar\s+to|credit\s+to|payment\s+from|from|to)\s+([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)/i,
    /(?:customer|grahak)\s+([a-zA-Z\u0900-\u097F]+)/i,
  ];

  const stopWords = new Set([
    'aaj', 'kal', 'parson', 'kitna', 'kitne', 'sabse', 'zyada', 'kiska', 'uska',
    'mera', 'apna', 'karo', 'kar', 'do', 'diya', 'diye', 'rupaye', 'rupees', 'rs',
    'udhaar', 'jama', 'account', 'mein', 'show', 'dikhao', 'list', 'check', 'total',
    'bhai', 'ji', 'sir', 'madam', 'grahak', 'customer', 'shree', 'shri', 'haan', 'nahi'
  ]);

  for (const pattern of markerPatterns) {
    const match = rawText.match(pattern);
    if (match && match[1]) {
      const candidate = match[1].trim();
      const firstWord = candidate.toLowerCase().split(' ')[0];
      if (!stopWords.has(firstWord) && candidate.length > 2) {
        // Capitalize properly
        const formatted = candidate
          .split(' ')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(' ');
        return { customerName: formatted, isNew: true };
      }
    }
  }

  return { isNew: true };
}

export function parseSpeechIntent(
  rawSpeech: string,
  knownCustomers: Customer[] = []
): ParsedIntent {
  const text = rawSpeech.trim();
  const lower = text.toLowerCase();

  // Baseline unknown / noise check
  if (!text || text.length < 2) {
    return {
      intent: 'UNKNOWN',
      rawText: text,
      confidence: 0,
      requiresConfirmation: false,
      clarificationPrompt: 'Thoda shor hai. Kripya ek baar phir se boliye.',
      proposedReply: 'Kripya thoda saaf aawaz mein boliye.',
    };
  }

  // 1. Explicit Confirmation commands: "Haan", "Haan kar do", "Save karo", "Confirm", "Yes", "Theek hai"
  if (
    /^(haan|ha|haa|yes|yep|yeah|kar\s*do|save\s*karo|theek\s*hai|confirm|bilkul|done)\b/i.test(lower) ||
    /^(haan\s*,?\s*(kar\s*do|save\s*karo|theek\s*hai|ho\s*gaya))/i.test(lower)
  ) {
    return {
      intent: 'CONFIRM',
      rawText: text,
      confidence: 0.98,
      requiresConfirmation: false,
      proposedReply: 'Theek hai, confirm kar rahe hain.',
    };
  }

  // 2. Explicit Cancellation commands: "Nahi", "Cancel karo", "Mat karo", "No", "Roko"
  if (
    /^(nahi|nahin|no|nope|cancel|cancel\s*karo|mat\s*karo|rehne\s*do|roko|galat)\b/i.test(lower) ||
    /^(nahi\s*,?\s*cancel\s*karo)/i.test(lower)
  ) {
    return {
      intent: 'CANCEL',
      rawText: text,
      confidence: 0.98,
      requiresConfirmation: false,
      proposedReply: 'Transaction cancel kar di gayi hai.',
    };
  }

  // 3. Amount update during confirmation: "Amount 700 kar do", "500 nahi 700", "Change amount to 700"
  if (
    /(?:amount|rupaye|rupees|paise)\s*(\d+)\s*(?:kar\s*do|karo|change)/i.test(lower) ||
    /\b\d+\s*(?:nahi|not)\s*(\d+)/i.test(lower) ||
    /^(?:amount|change\s+to|karo)\s*(\d+)/i.test(lower)
  ) {
    const updatedNum = extractNumberFromSpeech(lower);
    if (updatedNum) {
      return {
        intent: 'UPDATE_AMOUNT',
        amount: updatedNum,
        amountPaise: updatedNum * 100,
        rawText: text,
        confidence: 0.95,
        requiresConfirmation: true,
        proposedReply: `Amount badal kar ₹${updatedNum.toLocaleString('en-IN')} kar doon?`,
      };
    }
  }

  // 4. Balance check query: "Rahul ka kitna udhaar baaki hai?", "Check Rahul balance", "Kitna baaki hai"
  if (
    /(kitna|kitne)\s*(udhaar|baaki|baki|paisa|rupaye|balance)/i.test(lower) ||
    /(balance\s*(check|batao|kitna)|how\s*much\s*(does|owe|due))/i.test(lower)
  ) {
    const { customerName, matchedCustomer } = extractCustomerName(text, knownCustomers);
    return {
      intent: 'CHECK_BALANCE',
      customerName: matchedCustomer?.name || customerName,
      matchedCustomer,
      rawText: text,
      confidence: 0.92,
      requiresConfirmation: false,
      proposedReply: matchedCustomer
        ? `${matchedCustomer.name} ka kul baaki udhaar ₹${(matchedCustomer.balancePaise / 100).toLocaleString('en-IN')} hai.`
        : 'Kripya customer ka naam batayein jinka balance dekhna hai.',
    };
  }

  // 5. Top debtor query: "Sabse zyada udhaar kis customer ka hai?", "Who owes the most?"
  if (
    /(sabse\s*zyada|sabse\s*jyada|top|maximum)\s*(udhaar|baaki|debt|balance)/i.test(lower) ||
    /(who\s*owes\s*(the\s*)?most|highest\s*(credit|debt))/i.test(lower)
  ) {
    return {
      intent: 'TOP_DEBTOR',
      rawText: text,
      confidence: 0.95,
      requiresConfirmation: false,
    };
  }

  // 6. View transactions / ledger query: "Mujhe aaj ke transactions dikhao", "Today's ledger", "Aaj ka hisab"
  if (
    /(aaj\s*ke?\s*(transaction|transactions|hisab|khata|entries))|transactions\s*dikhao|show\s*today/i.test(lower) ||
    /(today'?s?\s*(transactions|ledger|sales))/i.test(lower)
  ) {
    return {
      intent: 'VIEW_TRANSACTIONS',
      rawText: text,
      confidence: 0.94,
      requiresConfirmation: false,
      proposedReply: 'Aaj ke transactions ledger mein dikha rahe hain.',
    };
  }

  // 7. Customers list query: "Saare customers dikhao", "Show all customers", "Customer list"
  if (
    /(customers?|grahak)\s*(dikhao|list|dikhaiye|show)/i.test(lower) ||
    /(show\s*all\s*customers?|list\s*customers?)/i.test(lower)
  ) {
    return {
      intent: 'LIST_CUSTOMERS',
      rawText: text,
      confidence: 0.92,
      requiresConfirmation: false,
      proposedReply: 'Ye rahi aapke dukan ke sabhi customers ki suchi.',
    };
  }

  // 8. Help query
  if (/(madad|help|kaise\s*use\s*karein|kya\s*bolu|commands)/i.test(lower)) {
    return {
      intent: 'HELP',
      rawText: text,
      confidence: 0.9,
      requiresConfirmation: false,
      proposedReply: 'Aap bol sakte hain: "Rahul ko 500 rupaye udhaar de diya" ya "Priya ne 200 wapas kiye".',
    };
  }

  // 9. Payment Repayment Intent (Jama / Return / Payment received)
  // Keywords: wapas kar diye, de diye (in return context), jama kiye, lautaye, paid, payment, received
  const isPayment =
    /(wapas|jama|lautaye|lautaya|chuka\s*diye|pay\s*kiya|payment|received|jama\s*karo)/i.test(lower) ||
    (/(?:tha|udhaar).*?(?:ab\s*usne|usne\s*ab|usne).*?(?:de\s*diye|diye|chukaye)/i.test(lower));

  // 10. Credit Intent (Udhaar / Add to khata / Given credit)
  // Keywords: udhaar de diya, udhaar diya, add kar do, credit kar do, likh do
  const isCredit =
    /(udhaar|credit|de\s*diya|diya|add\s*kar\s*do|khate\s*mein\s*likh|likh\s*lo|likh\s*do)/i.test(lower) &&
    !isPayment;

  // Extract amount and customer
  const amount = extractNumberFromSpeech(text);
  const { customerName, matchedCustomer } = extractCustomerName(text, knownCustomers);

  // If repayment intent detected
  if (isPayment) {
    if (!amount) {
      return {
        intent: 'RECORD_PAYMENT',
        customerName: matchedCustomer?.name || customerName,
        matchedCustomer,
        rawText: text,
        confidence: 0.65,
        requiresConfirmation: false,
        clarificationPrompt: customerName
          ? `${customerName} ne kitne rupaye jama / wapas kiye hain?`
          : 'Kitne rupaye jama kiye hain?',
        proposedReply: 'Kripya amount batayein.',
      };
    }

    if (!customerName && !matchedCustomer) {
      return {
        intent: 'RECORD_PAYMENT',
        amount,
        amountPaise: amount * 100,
        rawText: text,
        confidence: 0.65,
        requiresConfirmation: false,
        clarificationPrompt: `₹${amount.toLocaleString('en-IN')} kis customer ne jama kiye hain?`,
        proposedReply: 'Kripya customer ka naam batayein.',
      };
    }

    const cName = matchedCustomer?.name || customerName!;
    return {
      intent: 'RECORD_PAYMENT',
      customerName: cName,
      matchedCustomer,
      amount,
      amountPaise: amount * 100,
      rawText: text,
      confidence: 0.95,
      requiresConfirmation: true,
      proposedReply: `${cName} ne ₹${amount.toLocaleString('en-IN')} jama kiye hain. Kya unke account mein entry save kar doon?`,
    };
  }

  // If credit intent detected or has both customer and amount
  if (isCredit || (amount && (customerName || matchedCustomer))) {
    if (!amount) {
      return {
        intent: 'ADD_CREDIT',
        customerName: matchedCustomer?.name || customerName,
        matchedCustomer,
        rawText: text,
        confidence: 0.65,
        requiresConfirmation: false,
        clarificationPrompt: customerName
          ? `${customerName} ko kitne rupaye ka udhaar diya hai?`
          : 'Kitne rupaye ka udhaar add karna hai?',
        proposedReply: 'Kripya amount batayein.',
      };
    }

    if (!customerName && !matchedCustomer) {
      return {
        intent: 'ADD_CREDIT',
        amount,
        amountPaise: amount * 100,
        rawText: text,
        confidence: 0.65,
        requiresConfirmation: false,
        clarificationPrompt: `₹${amount.toLocaleString('en-IN')} ka udhaar kis customer ke naam likhna hai?`,
        proposedReply: 'Kripya customer ka naam batayein.',
      };
    }

    const cName = matchedCustomer?.name || customerName!;
    return {
      intent: 'ADD_CREDIT',
      customerName: cName,
      matchedCustomer,
      amount,
      amountPaise: amount * 100,
      rawText: text,
      confidence: 0.95,
      requiresConfirmation: true,
      proposedReply: `${cName} ke account mein ₹${amount.toLocaleString('en-IN')} udhaar add kar doon?`,
    };
  }

  // Unclear / ambiguous fallback
  return {
    intent: 'UNKNOWN',
    rawText: text,
    confidence: 0.2,
    requiresConfirmation: false,
    clarificationPrompt: 'Aapka command poori tarah samajh nahi aaya. Udhaar ya jama bolne ke liye customer ka naam aur rupaye boliye.',
    proposedReply: 'Samajh nahi aaya. Ek baar phir boliye ya text se likhiye.',
  };
}
