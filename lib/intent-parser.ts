import { ParsedIntent, Customer } from './types';

// Map of Hindi Devanagari digits to standard digits
const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
};

// Complete 0-99 Roman & Devanagari Number Words
const BASE_NUMBER_WORDS: Record<string, number> = {
  // 0-9
  'shunya': 0, 'zero': 0, 'शून्य': 0,
  'ek': 1, 'one': 1, 'एक': 1,
  'do': 2, 'two': 2, 'दो': 2,
  'teen': 3, 'tin': 3, 'three': 3, 'तीन': 3,
  'char': 4, 'four': 4, 'चार': 4,
  'paanch': 5, 'panch': 5, 'five': 5, 'पांच': 5, 'पाँच': 5,
  'che': 6, 'chhe': 6, 'chhah': 6, 'six': 6, 'छह': 6, 'छः': 6,
  'saat': 7, 'seven': 7, 'सात': 7,
  'aath': 8, 'eight': 8, 'आठ': 8,
  'nau': 9, 'nine': 9, 'नौ': 9,
  // 10-19
  'das': 10, 'ten': 10, 'दस': 10,
  'gyarah': 11, 'eleven': 11, 'ग्यारह': 11,
  'barah': 12, 'twelve': 12, 'बारह': 12,
  'terah': 13, 'thirteen': 13, 'तेरह': 13,
  'chaudah': 14, 'fourteen': 14, 'चौदह': 14,
  'pandrah': 15, 'fifteen': 15, 'पंद्रह': 15, 'पन्द्रह': 15,
  'solah': 16, 'sixteen': 16, 'सोलह': 16,
  'satrah': 17, 'seventeen': 17, 'सत्रह': 17,
  'atharah': 18, 'eighteen': 18, 'अठारह': 18,
  'unnis': 19, 'nineteen': 19, 'उन्नीस': 19,
  // 20-29
  'bees': 20, 'twenty': 20, 'बीस': 20,
  'ikkis': 21, 'इक्कीस': 21,
  'bais': 22, 'बाईस': 22,
  'teis': 23, 'तेईस': 23,
  'chaubis': 24, 'चौबीस': 24,
  'pachees': 25, 'pachis': 25, 'पच्चीस': 25, 'पचीस': 25,
  'chabbis': 26, 'छब्बीस': 26,
  'sattais': 27, 'सत्ताईस': 27,
  'athais': 28, 'अट्ठाईस': 28,
  'untis': 29, 'उनतीस': 29,
  // 30-39
  'tees': 30, 'thirty': 30, 'तीस': 30,
  'iktis': 31, 'इकत्तीस': 31,
  'battis': 32, 'बत्तीस': 32,
  'tentis': 33, 'तैंतीस': 33,
  'chautis': 34, 'चौंतीस': 34,
  'paintis': 35, 'पैंतीस': 35,
  'chattis': 36, 'छत्तीस': 36,
  'saintis': 37, 'सैंतीस': 37,
  'adhtis': 38, 'अड़तीस': 38,
  'untalis': 39, 'unchalis': 39, 'उनतालीस': 39,
  // 40-49
  'chalis': 40, 'forty': 40, 'चालीस': 40,
  'iktalis': 41, 'इकतालीस': 41,
  'bayalis': 42, 'बयालीस': 42,
  'tetalis': 43, 'तैंतालीस': 43,
  'chaualis': 44, 'चौवालीस': 44,
  'paintalis': 45, 'पैंतालीस': 45,
  'chhiyalis': 46, 'छियालीस': 46,
  'saintalis': 47, 'सैंतालीस': 47,
  'adhtalis': 48, 'अड़तालीस': 48,
  'unchas': 49, 'उनचास': 49,
  // 50-59
  'pachas': 50, 'fifty': 50, 'पचास': 50,
  'ikyawan': 51, 'इक्यावन': 51,
  'bawan': 52, 'बावन': 52,
  'tirpan': 53, 'तिरेपन': 53,
  'chaunwan': 54, 'चौवन': 54,
  'pachpan': 55, 'पचपन': 55,
  'chhappan': 56, 'छप्पन': 56,
  'sattawan': 57, 'सत्तावन': 57,
  'athaunwan': 58, 'अट्ठावन': 58,
  'unsath': 59, 'उनसठ': 59,
  // 60-69
  'saath': 60, 'sixty': 60, 'साठ': 60,
  'iksath': 61, 'इकसठ': 61,
  'basath': 62, 'बासठ': 62,
  'tirsath': 63, 'तिरसठ': 63,
  'chausath': 64, 'चौसठ': 64,
  'painsath': 65, 'पैंसठ': 65,
  'chiyasath': 66, 'छियासठ': 66,
  'sadsath': 67, 'सड़सठ': 67,
  'arhsath': 68, 'अड़सठ': 68,
  'unhattar': 69, 'उनहत्तर': 69,
  // 70-79
  'sattar': 70, 'seventy': 70, 'सत्तर': 70,
  'ikhattar': 71, 'इकहत्तर': 71,
  'bahattar': 72, 'बहत्तर': 72,
  'tihattar': 73, 'तिहत्तर': 73,
  'chauhattar': 74, 'चौहत्तर': 74,
  'pachhattar': 75, 'पचहत्तर': 75,
  'chhihattar': 76, 'छिहत्तर': 76,
  'satattar': 77, 'सतहत्तर': 77,
  'athattar': 78, 'अठहत्तर': 78,
  'unasi': 79, 'unassi': 79, 'उन्यासी': 79,
  // 80-89
  'assi': 80, 'eighty': 80, 'अस्सी': 80,
  'ikyasi': 81, 'इक्यासी': 81,
  'bayasi': 82, 'बयासी': 82,
  'tirasi': 83, 'तिरासी': 83,
  'chaurasi': 84, 'चौरासी': 84,
  'pachasi': 85, 'पचासी': 85,
  'chhiyasi': 86, 'छियासी': 86,
  'sattasi': 87, 'सत्तासी': 87,
  'athasi': 88, 'अट्ठासी': 88,
  'nawasi': 89, 'नवासी': 89,
  // 90-99
  'nabbe': 90, 'ninety': 90, 'नब्बे': 90,
  'ikyanwe': 91, 'इक्यानवे': 91,
  'banwe': 92, 'बानवे': 92,
  'tiranwe': 93, 'तिरानवे': 93,
  'chauranwe': 94, 'चौरानवे': 94,
  'pachanwe': 95, 'पचानवे': 95,
  'chhiyanwe': 96, 'छियानवे': 96,
  'sattanwe': 97, 'सत्तानवे': 97,
  'athanwe': 98, 'अट्ठानवे': 98,
  'ninyanwe': 99, 'निन्यानवे': 99,
};

// Multipliers
const MULTIPLIERS: Record<string, number> = {
  'sau': 100, 'so': 100, 'hundred': 100, 'सौ': 100,
  'hazaar': 1000, 'hazar': 1000, 'thousand': 1000, 'k': 1000, 'हजार': 1000, 'हज़ार': 1000,
  'lakh': 100000, 'laakh': 100000, 'लाख': 100000,
  'crore': 10000000, 'करोड़': 10000000, 'करोड': 10000000,
};

// Fractional words
const FRACTIONS: Record<string, number> = {
  'dedh': 1.5, 'derh': 1.5, 'डेढ़': 1.5,
  'dhai': 2.5, 'dhayi': 2.5, 'ढाई': 2.5,
  'sawa': 1.25, 'सवा': 1.25,
};

export function normalizeDevanagariAndPunct(str: string): string {
  // Convert Devanagari numerals
  let res = str.replace(/[०-९]/g, (d) => DEVANAGARI_DIGITS[d] || d);
  // Remove commas in numbers (e.g. 1,200 -> 1200)
  res = res.replace(/(\d+),(\d+)/g, '$1$2');
  return res;
}

function isDoVerb(tokens: string[], index: number): boolean {
  // Check if "do" is the verb "give/do" rather than number 2
  const t = tokens[index].toLowerCase();
  if (t !== 'do' && t !== 'दो') return false;

  if (index > 0) {
    const prev = tokens[index - 1].toLowerCase();
    if (['kar', 'de', 'likh', 'bata', 'rakh', 'mat', 'aur', 'wapas', 'add'].includes(prev)) {
      return true;
    }
  }
  // If at the end of utterance and preceded by non-number
  if (index === tokens.length - 1 && index > 0) {
    const prev = tokens[index - 1].toLowerCase();
    if (!isNumberToken(tokens, index - 1)) {
      return true;
    }
  }
  return false;
}

function isNumberToken(tokens: string[], index: number): boolean {
  const t = tokens[index].toLowerCase();
  if (isDoVerb(tokens, index)) return false;

  return (
    /^\d+(\.\d+)?$/.test(t) ||
    /^\d+k$/i.test(t) ||
    BASE_NUMBER_WORDS[t] !== undefined ||
    MULTIPLIERS[t] !== undefined ||
    FRACTIONS[t] !== undefined ||
    t === 'saadhe' || t === 'sadhe' || t === 'साढ़े'
  );
}

function parseTokenSpan(tokens: string[]): number | null {
  let total = 0;
  let currentGroup = 0;
  let i = 0;
  let hasValid = false;

  while (i < tokens.length) {
    const raw = tokens[i].toLowerCase();

    // Check "1.5k" or "5k"
    const kMatch = raw.match(/^(\d+(?:\.\d+)?)k$/i);
    if (kMatch) {
      hasValid = true;
      currentGroup += parseFloat(kMatch[1]) * 1000;
      i++;
      continue;
    }

    // Check fractions "dedh", "dhai", "sawa"
    if (FRACTIONS[raw]) {
      hasValid = true;
      let val = FRACTIONS[raw];
      if (i + 1 < tokens.length && MULTIPLIERS[tokens[i + 1].toLowerCase()]) {
        val = val * MULTIPLIERS[tokens[i + 1].toLowerCase()];
        i++;
      }
      currentGroup += val;
      i++;
      continue;
    }

    // Check "saadhe" / "sadhe" / "साढ़े" (adds 0.5 to unit)
    if (raw === 'saadhe' || raw === 'sadhe' || raw === 'साढ़े') {
      hasValid = true;
      let baseVal = 0;
      i++;
      if (i < tokens.length) {
        const nextTok = tokens[i].toLowerCase();
        if (BASE_NUMBER_WORDS[nextTok] !== undefined) {
          baseVal = BASE_NUMBER_WORDS[nextTok];
          i++;
        } else if (/^\d+(\.\d+)?$/.test(nextTok)) {
          baseVal = parseFloat(nextTok);
          i++;
        }
      }
      baseVal += 0.5;
      if (i < tokens.length && MULTIPLIERS[tokens[i].toLowerCase()]) {
        baseVal = baseVal * MULTIPLIERS[tokens[i].toLowerCase()];
        i++;
      }
      currentGroup += baseVal;
      continue;
    }

    // Check digits
    if (/^\d+(\.\d+)?$/.test(raw)) {
      hasValid = true;
      let val = parseFloat(raw);
      if (i + 1 < tokens.length && MULTIPLIERS[tokens[i + 1].toLowerCase()]) {
        val = val * MULTIPLIERS[tokens[i + 1].toLowerCase()];
        i++;
      }
      currentGroup += val;
      i++;
      continue;
    }

    // Check base word
    if (BASE_NUMBER_WORDS[raw] !== undefined) {
      hasValid = true;
      let val = BASE_NUMBER_WORDS[raw];
      if (i + 1 < tokens.length && MULTIPLIERS[tokens[i + 1].toLowerCase()]) {
        val = val * MULTIPLIERS[tokens[i + 1].toLowerCase()];
        i++;
      }
      currentGroup += val;
      i++;
      continue;
    }

    // Check standalone multiplier
    if (MULTIPLIERS[raw]) {
      hasValid = true;
      const mult = MULTIPLIERS[raw];
      if (currentGroup === 0) {
        currentGroup = mult;
      } else {
        currentGroup = currentGroup * mult;
      }
      total += currentGroup;
      currentGroup = 0;
      i++;
      continue;
    }

    i++;
  }

  total += currentGroup;
  return hasValid ? total : null;
}

export interface AmountDetailsResult {
  amount: number | null; // In Rupees
  amountPaise: number | null; // In integer paise
  isAmbiguous: boolean;
  ambiguityPrompt?: string;
  isRejected: boolean;
  rejectPrompt?: string;
}

export function extractAmountsDetails(text: string): AmountDetailsResult {
  const norm = normalizeDevanagariAndPunct(text);
  // Separate symbols but keep decimals inside numbers
  const clean = norm.replace(/[₹,?!]/g, ' ');
  const rawTokens = clean.split(/\s+/).filter(Boolean);

  const spans: string[][] = [];
  let currentSpan: string[] = [];

  for (let i = 0; i < rawTokens.length; i++) {
    if (isNumberToken(rawTokens, i)) {
      currentSpan.push(rawTokens[i]);
    } else {
      if (currentSpan.length > 0) {
        spans.push(currentSpan);
        currentSpan = [];
      }
    }
  }
  if (currentSpan.length > 0) {
    spans.push(currentSpan);
  }

  const values: number[] = spans
    .map((s) => parseTokenSpan(s))
    .filter((v): v is number => v !== null && v > 0);

  // Check multi-amount ambiguity vs correction
  if (values.length > 1) {
    const isCorrection =
      /(?:nahi|not|mat|change to|nahi nahi)[^\w\d]*\d+/i.test(clean) ||
      /\d+[^\w\d]*(?:nahi|not)[^\w\d]*\d+/i.test(clean);

    if (isCorrection) {
      const finalVal = values[values.length - 1];
      return validateAmountBounds(finalVal);
    } else {
      return {
        amount: null,
        amountPaise: null,
        isAmbiguous: true,
        ambiguityPrompt: 'Kripya ek baar mein ek hi entry boliye.',
        isRejected: false,
      };
    }
  }

  if (values.length === 1) {
    return validateAmountBounds(values[0]);
  }

  return {
    amount: null,
    amountPaise: null,
    isAmbiguous: false,
    isRejected: false,
  };
}

function validateAmountBounds(val: number): AmountDetailsResult {
  if (val <= 0) {
    return {
      amount: null,
      amountPaise: null,
      isAmbiguous: false,
      isRejected: true,
      rejectPrompt: 'Kripya 0 se badi rashi batayein.',
    };
  }

  // Maximum Rs 10,00,000 per entry (100,000,000 paise)
  if (val > 1000000) {
    return {
      amount: null,
      amountPaise: null,
      isAmbiguous: false,
      isRejected: true,
      rejectPrompt: 'Rashi bohot zyada hai (maximum ₹10,00,000). Kripya sahi amount batayein.',
    };
  }

  const paise = Math.round(val * 100);
  return {
    amount: val,
    amountPaise: paise,
    isAmbiguous: false,
    isRejected: false,
  };
}

export function extractNumberFromSpeech(text: string): number | null {
  const details = extractAmountsDetails(text);
  return details.amount;
}

export function extractCustomerName(
  rawText: string,
  knownCustomers: Customer[]
): {
  customerName?: string;
  matchedCustomer?: Customer;
  isNew: boolean;
} {
  const text = rawText.toLowerCase();

  // 1. Search against known customers (longest first)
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

  // 2. Extract using Hindi & English markers
  const markerPatterns = [
    /([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)\s+(?:ko|ke\s+account\s+mein|ke\s+khate\s+mein|ne|se|ka|ki|ke)\b/i,
    /(?:udhaar\s+to|credit\s+to|payment\s+from|paid\s+by|from|to)\s+([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)/i,
    /([a-zA-Z\u0900-\u097F]+)\s+(?:paid|gives|pays)\b/i,
    /(?:customer|grahak)\s+([a-zA-Z\u0900-\u097F]+)/i,
  ];

  const stopWords = new Set([
    'aaj', 'kal', 'parson', 'kitna', 'kitne', 'sabse', 'zyada', 'kiska', 'uska',
    'mera', 'apna', 'karo', 'kar', 'do', 'diya', 'diye', 'rupaye', 'rupees', 'rs',
    'udhaar', 'jama', 'account', 'mein', 'show', 'dikhao', 'list', 'check', 'total',
    'bhai', 'ji', 'sir', 'madam', 'grahak', 'customer', 'shree', 'shri', 'haan', 'nahi',
    'paid', 'payment', 'cash'
  ]);

  for (const pattern of markerPatterns) {
    const match = rawText.match(pattern);
    if (match && match[1]) {
      const candidate = match[1].trim();
      const firstWord = candidate.toLowerCase().split(' ')[0];
      if (!stopWords.has(firstWord) && candidate.length > 2) {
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

  // Extract amount details using tokenizer
  const amountDetails = extractAmountsDetails(text);

  // If multi-amount ambiguity detected
  if (amountDetails.isAmbiguous) {
    return {
      intent: 'UNKNOWN',
      rawText: text,
      confidence: 0,
      requiresConfirmation: false,
      clarificationPrompt: amountDetails.ambiguityPrompt || 'Kripya ek baar mein ek hi entry boliye.',
      proposedReply: 'Kripya ek baar mein ek hi grahak ka hisab boliye.',
    };
  }

  // If rejected amount (out of bounds or non-positive)
  if (amountDetails.isRejected) {
    return {
      intent: 'UNKNOWN',
      rawText: text,
      confidence: 0,
      requiresConfirmation: false,
      clarificationPrompt: amountDetails.rejectPrompt || 'Kripya sahi rashi batayein.',
      proposedReply: amountDetails.rejectPrompt || 'Kripya sahi rashi batayein.',
    };
  }

  // Confirmation-state commands:
  // "Haan", "Haan kar do", "Save karo", "Confirm"
  // Note: Only if the utterance is short or pure confirmation (e.g. NOT "Haan Rahul ko 500 udhaar")
  const isBareConfirm =
    /^(haan|ha|haa|yes|yep|yeah|kar\s*do|save\s*karo|theek\s*hai|confirm|bilkul|done)\b/i.test(lower) &&
    !/(?:udhaar|jama|rupaye|rupees|rs|\d+|ko|ne|se)/i.test(lower);

  if (isBareConfirm) {
    return {
      intent: 'CONFIRM',
      rawText: text,
      confidence: 0.98,
      requiresConfirmation: false,
      proposedReply: 'Theek hai, confirm kar rahe hain.',
    };
  }

  // Update amount command during confirmation, e.g. "700 kar do", "saat sau kar do", "nahi nahi, 700 kar do"
  const isUpdateAmount =
    !/(?:udhaar|credit|jama|baaki|hisab|add\s*kar)/i.test(lower) &&
    (/(?:amount|rupaye|rupees|paise)\s*.*?(?:kar\s*do|karo|change)/i.test(lower) ||
      /(?:nahi|not)[^\w\d]*(?:nahi)?[^\w\d]*.*?(?:kar\s*do|karo)/i.test(lower) ||
      /^(?:amount|change\s+to\s+)?(?:nahi\s+)?(?:[a-zA-Z\d\s]+)\s+(?:kar\s*do|karo)$/i.test(lower));

  if (isUpdateAmount && amountDetails.amount && !/(?:udhaar|jama|baaki)/i.test(lower)) {
    return {
      intent: 'UPDATE_AMOUNT',
      amount: amountDetails.amount,
      amountPaise: amountDetails.amountPaise!,
      rawText: text,
      confidence: 0.95,
      requiresConfirmation: true,
      proposedReply: `Amount badal kar ₹${amountDetails.amount.toLocaleString('en-IN')} kar doon?`,
    };
  }

  // Pure cancellation command: "Nahi", "Cancel karo", "Mat karo"
  const isBareCancel =
    /^(nahi|nahin|no|nope|cancel|cancel\s*karo|mat\s*karo|rehne\s*do|roko|galat)$/i.test(lower) ||
    /^(nahi\s*,?\s*cancel\s*karo)$/i.test(lower);

  if (isBareCancel) {
    return {
      intent: 'CANCEL',
      rawText: text,
      confidence: 0.98,
      requiresConfirmation: false,
      proposedReply: 'Transaction cancel kar di gayi hai.',
    };
  }

  // Check balance query
  if (
    /(kitna|kitne)\s*(udhaar|baaki|baki|paisa|rupaye|balance)/i.test(lower) ||
    /(balance\s*(check|batao|kitna)|hisab\s*batao|how\s*much\s*(does|owe|due))/i.test(lower)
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

  // Top debtor query
  if (
    /(sabse\s*zyada|sabse\s*jyada|top|maximum)\s*(udhaar|baaki|debt|balance)/i.test(lower) ||
    /(who\s*owes\s*(the\s*)?most|highest\s*(credit|debt)|sabse\s*zyada\s*udhaar\s*kiska)/i.test(lower)
  ) {
    return {
      intent: 'TOP_DEBTOR',
      rawText: text,
      confidence: 0.95,
      requiresConfirmation: false,
    };
  }

  // View transactions query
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

  // Customer list query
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

  // Help query
  if (/(madad|help|kaise\s*use\s*karein|kya\s*bolu|commands)/i.test(lower)) {
    return {
      intent: 'HELP',
      rawText: text,
      confidence: 0.9,
      requiresConfirmation: false,
      proposedReply: 'Aap bol sakte hain: "Rahul ko 500 rupaye udhaar de diya" ya "Priya ne 200 wapas kiye".',
    };
  }

  // Standard transactions (Credit or Payment)
  const isPayment =
    /(wapas|jama|lautaye|lautaya|chuka\s*diye|pay\s*kiya|paid|payment|received|mile|mila)/i.test(lower);

  const isCredit =
    /(udhaar|credit|de\s*diya|diya|de\s*do|add\s*kar\s*do|khate\s*mein\s*likh|likh\s*lo|likh\s*do)/i.test(lower) &&
    !isPayment;

  const amount = amountDetails.amount;
  const amountPaise = amountDetails.amountPaise;
  const { customerName, matchedCustomer } = extractCustomerName(text, knownCustomers);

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
        amount: amount || undefined,
        amountPaise: amountPaise || undefined,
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
      amount: amount || undefined,
      amountPaise: amountPaise || undefined,
      rawText: text,
      confidence: 0.95,
      requiresConfirmation: true,
      proposedReply: `${cName} ne ₹${amount.toLocaleString('en-IN')} jama kiye hain. Kya unke account mein entry save kar doon?`,
    };
  }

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
        amount: amount || undefined,
        amountPaise: amountPaise || undefined,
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
      amount: amount || undefined,
      amountPaise: amountPaise || undefined,
      rawText: text,
      confidence: 0.95,
      requiresConfirmation: true,
      proposedReply: `${cName} ke account mein ₹${amount.toLocaleString('en-IN')} udhaar add kar doon?`,
    };
  }

  return {
    intent: 'UNKNOWN',
    rawText: text,
    confidence: 0.2,
    requiresConfirmation: false,
    clarificationPrompt: 'Aapka command poori tarah samajh nahi aaya. Udhaar ya jama bolne ke liye customer ka naam aur rupaye boliye.',
    proposedReply: 'Samajh nahi aaya. Ek baar phir boliye ya text se likhiye.',
  };
}
