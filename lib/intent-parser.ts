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
  'chaar': 4, 'char': 4, 'four': 4, 'चार': 4,
  'paanch': 5, 'panch': 5, 'five': 5, 'पांच': 5, 'पाँच': 5,
  'chhe': 6, 'chheh': 6, 'chhah': 6, 'che': 6, 'six': 6, 'छह': 6, 'छः': 6, 'छ': 6,
  'saat': 7, 'sat': 7, 'seven': 7, 'सात': 7,
  'aath': 8, 'aat': 8, 'ath': 8, 'eight': 8, 'आठ': 8,
  'nau': 9, 'no': 9, 'nine': 9, 'नौ': 9,
  // 10-19
  'das': 10, 'dus': 10, 'ten': 10, 'दस': 10,
  'gyarah': 11, 'gyara': 11, 'eleven': 11, 'ग्यारह': 11,
  'barah': 12, 'baarah': 12, 'bara': 12, 'twelve': 12, 'बारह': 12,
  'terah': 13, 'tera': 13, 'thirteen': 13, 'तेरह': 13,
  'chaudah': 14, 'choudah': 14, 'chauda': 14, 'fourteen': 14, 'चौदह': 14,
  'pandrah': 15, 'pandra': 15, 'fifteen': 15, 'पंद्रह': 15, 'पन्द्रह': 15,
  'solah': 16, 'sola': 16, 'sixteen': 16, 'सोलह': 16,
  'satrah': 17, 'satra': 17, 'seventeen': 17, 'सत्रह': 17,
  'atharah': 18, 'athara': 18, 'eighteen': 18, 'अठारह': 18,
  'unnis': 19, 'unnees': 19, 'nineteen': 19, 'उन्नीस': 19,
  // 20-29
  'bees': 20, 'bis': 20, 'twenty': 20, 'बीस': 20,
  'ikkis': 21, 'ikkees': 21, 'इक्कीस': 21,
  'bais': 22, 'baees': 22, 'बाईस': 22,
  'teis': 23, 'teees': 23, 'तेईस': 23,
  'chaubis': 24, 'chaubees': 24, 'चौबीस': 24,
  'pachees': 25, 'pachis': 25, 'pachchis': 25, 'पच्चीस': 25, 'पचीस': 25,
  'chabbis': 26, 'chhabees': 26, 'छब्बीस': 26,
  'sattais': 27, 'sattaees': 27, 'सत्ताईस': 27,
  'athais': 28, 'athaees': 28, 'अट्ठाईस': 28,
  'untis': 29, 'untees': 29, 'उनतीस': 29,
  // 30-39
  'tees': 30, 'tis': 30, 'thirty': 30, 'तीस': 30,
  'iktis': 31, 'ikatees': 31, 'इकत्तीस': 31, 'इकतीस': 31,
  'battis': 32, 'battees': 32, 'बत्तीस': 32,
  'tentis': 33, 'tentees': 33, 'taintis': 33, 'तैंतीस': 33,
  'chautis': 34, 'chautees': 34, 'चौंतीस': 34,
  'paintis': 35, 'paintees': 35, 'पैंतीस': 35,
  'chattis': 36, 'chhattees': 36, 'छत्तीस': 36,
  'saintis': 37, 'saintees': 37, 'सैंतीस': 37,
  'adhtis': 38, 'adhtees': 38, 'अड़तीस': 38,
  'untalis': 39, 'unchalis': 39, 'untalees': 39, 'उनतालीस': 39, 'उनचालीस': 39,
  // 40-49
  'chalis': 40, 'chaalis': 40, 'chalees': 40, 'forty': 40, 'चालीस': 40,
  'iktalis': 41, 'iktalees': 41, 'इकतालीस': 41,
  'bayalis': 42, 'bayalees': 42, 'बयालीस': 42,
  'tetalis': 43, 'tentalees': 43, 'taitalis': 43, 'तैंतालीस': 43,
  'chaualis': 44, 'chawalees': 44, 'chauwanlees': 44, 'चौवालीस': 44,
  'paintalis': 45, 'paintalees': 45, 'पैंतालीस': 45,
  'chhiyalis': 46, 'chhiyalees': 46, 'छियालीस': 46,
  'saintalis': 47, 'saintalees': 47, 'सैंतालीस': 47,
  'adhtalis': 48, 'adhtalees': 48, 'अड़तालीस': 48,
  'unchas': 49, 'unchaas': 49, 'उनचास': 49,
  // 50-59
  'pachas': 50, 'pachaas': 50, 'fifty': 50, 'पचास': 50,
  'ikyawan': 51, 'इक्यावन': 51,
  'bawan': 52, 'baawan': 52, 'बावन': 52,
  'tirpan': 53, 'तिरेपन': 53, 'तिर्पण': 53,
  'chaunwan': 54, 'chauwan': 54, 'चौवन': 54,
  'pachpan': 55, 'पचपन': 55,
  'chhappan': 56, 'छप्पन': 56,
  'sattawan': 57, 'सत्तावन': 57,
  'athaunwan': 58, 'athawan': 58, 'अट्ठावन': 58,
  'unsath': 59, 'उनसठ': 59,
  // 60-69
  'saath': 60, 'sathe': 60, 'sixty': 60, 'साठ': 60,
  'iksath': 61, 'इकसठ': 61,
  'basath': 62, 'baasath': 62, 'बासठ': 62,
  'tirsath': 63, 'तिरसठ': 63,
  'chausath': 64, 'चौसठ': 64,
  'painsath': 65, 'पैंसठ': 65,
  'chiyasath': 66, 'chhiyasath': 66, 'छियासठ': 66,
  'sadsath': 67, 'sarsath': 67, 'सड़सठ': 67,
  'arhsath': 68, 'adhsath': 68, 'अड़सठ': 68,
  'unhattar': 69, 'उनहत्तर': 69,
  // 70-79
  'sattar': 70, 'seventy': 70, 'सत्तर': 70,
  'ikhattar': 71, 'इकहत्तर': 71,
  'bahattar': 72, 'बहत्तर': 72,
  'tihattar': 73, 'तिहत्तर': 73,
  'chauhattar': 74, 'चौहत्तर': 74,
  'pachhattar': 75, 'पचहत्तर': 75,
  'chhihattar': 76, 'छिहत्तर': 76,
  'satattar': 77, 'sathattar': 77, 'सतहत्तर': 77,
  'athattar': 78, 'athahattar': 78, 'अठहत्तर': 78,
  'unasi': 79, 'unassi': 79, 'उन्यासी': 79, 'उनासी': 79,
  // 80-89
  'assi': 80, 'eighty': 80, 'अस्सी': 80,
  'ikyasi': 81, 'इक्यासी': 81,
  'bayasi': 82, 'byasi': 82, 'बयासी': 82,
  'tirasi': 83, 'तिरासी': 83,
  'chaurasi': 84, 'चौरासी': 84,
  'pachasi': 85, 'पचासी': 85,
  'chhiyasi': 86, 'छियासी': 86,
  'sattasi': 87, 'satasi': 87, 'सत्तासी': 87,
  'athasi': 88, 'athhasi': 88, 'अट्ठासी': 88,
  'nawasi': 89, 'नवासी': 89,
  // 90-99
  'nabbe': 90, 'ninety': 90, 'नब्बे': 90,
  'ikyanwe': 91, 'ikyanve': 91, 'इक्यानवे': 91,
  'banwe': 92, 'baanve': 92, 'बानवे': 92,
  'tiranwe': 93, 'tiranve': 93, 'तिरानवे': 93,
  'chauranwe': 94, 'chauranve': 94, 'चौरानवे': 94,
  'pachanwe': 95, 'pachanve': 95, 'पचानवे': 95,
  'chhiyanwe': 96, 'chhiyanve': 96, 'छियानवे': 96,
  'sattanwe': 97, 'santanve': 97, 'सत्तानवे': 97,
  'athanwe': 98, 'anthanve': 98, 'अट्ठानवे': 98,
  'ninyanwe': 99, 'ninyanve': 99, 'निन्यानवे': 99,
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
  let res = str.replace(/[०-९]/g, (d) => DEVANAGARI_DIGITS[d] || d);
  res = res.replace(/(\d+),(\d+)/g, '$1$2');
  return res;
}

const VERB_DO_PREFIXES = new Set([
  'de', 'udhaar', 'likh', 'kar', 'add',
  'bata', 'rakh', 'mat', 'wapas', 'jod', 'chhod',
  'दे', 'उधार', 'लिख', 'कर', 'ऐड',
  'बता', 'रख', 'मत', 'वापस', 'जोड़', 'छोड़',
]);

const CURRENCY_WORDS = new Set([
  'rupaye', 'rupayee', 'rupya', 'rupay', 'rupee', 'rupees', 'rs', 're', 'inr', 'paisa', 'paise',
  'रुपये', 'रुपया', 'रुपए', 'रु', 'पैसे', 'पैसा',
]);

const MULTIPLIER_WORDS = new Set([
  'sau', 'so', 'hundred', 'सौ',
  'hazaar', 'hazar', 'thousand', 'k', 'हजार', 'हज़ार',
  'lakh', 'laakh', 'लाख',
  'crore', 'करोड़', 'करोड',
]);

function isDoVerb(tokens: string[], index: number): boolean {
  const t = tokens[index].toLowerCase();
  if (t !== 'do' && t !== 'दो') return false;

  // Approach: treat "do" as a verb when it directly follows "de", "udhaar", "likh", "kar", or "add", or is the last token.
  if (index > 0) {
    const prev = tokens[index - 1].toLowerCase();
    if (VERB_DO_PREFIXES.has(prev)) {
      return true;
    }
  }

  if (index === tokens.length - 1) {
    return true;
  }

  return false;
}

function isBaseNumberOrMultiplierToken(token: string): boolean {
  if (!token) return false;
  const t = token.toLowerCase();
  return (
    /^\d+(\.\d+)?$/.test(t) ||
    /^\d+k$/i.test(t) ||
    BASE_NUMBER_WORDS[t] !== undefined ||
    MULTIPLIERS[t] !== undefined ||
    FRACTIONS[t] !== undefined ||
    t === 'saadhe' || t === 'sadhe' || t === 'साढ़े'
  );
}

function isNumberToken(tokens: string[], index: number): boolean {
  const t = tokens[index].toLowerCase();

  // Special disambiguation for "do" (give verb vs. number two)
  if (t === 'do' || t === 'दो') {
    // 1. Verb rule: treat "do" as a verb when it directly follows "de", "udhaar", "likh", "kar", or "add", or is the last token.
    if (isDoVerb(tokens, index)) {
      return false;
    }
    // 2. Number rule: treat it as the number two when followed by a multiplier (sau/hazaar/lakh) or a currency word,
    // or when directly continuing a multiplier unit (e.g. "ek sau do" = 102, "do hazaar do" = 2002).
    if (index + 1 < tokens.length) {
      const next = tokens[index + 1].toLowerCase();
      if (MULTIPLIER_WORDS.has(next) || CURRENCY_WORDS.has(next)) {
        return true;
      }
    }
    if (index > 0) {
      const prev = tokens[index - 1].toLowerCase();
      if (MULTIPLIER_WORDS.has(prev)) {
        return true;
      }
    }
    // 3. If it is still ambiguous, do not treat as number two (ask a clarifying question; never guess).
    return false;
  }

  return isBaseNumberOrMultiplierToken(t);
}

function isValidPreMultiplierToken(tokens: string[], index: number): boolean {
  if (index < 0) return false;
  return isNumberToken(tokens, index);
}

function parseTokenSpan(tokens: string[]): number | null {
  let total = 0;
  let currentGroup = 0;
  let i = 0;
  let hasValid = false;

  while (i < tokens.length) {
    const raw = tokens[i].toLowerCase();

    const kMatch = raw.match(/^(\d+(?:\.\d+)?)k$/i);
    if (kMatch) {
      hasValid = true;
      currentGroup += parseFloat(kMatch[1]) * 1000;
      i++;
      continue;
    }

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

    if (MULTIPLIERS[raw]) {
      hasValid = true;
      const mult = MULTIPLIERS[raw];
      if (currentGroup === 0) {
        // Multiplier without preceding count must not assume 1
        return null;
      }
      currentGroup = currentGroup * mult;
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
  const clean = norm.replace(/[₹,?!]/g, ' ');
  const rawTokens = clean.split(/\s+/).filter(Boolean);

  // Safety rule: if a multiplier word is present and the token immediately before it is not a recognised number,
  // return a clarifying question and no amount.
  for (let i = 0; i < rawTokens.length; i++) {
    const tokLower = rawTokens[i].toLowerCase();
    if (MULTIPLIERS[tokLower] !== undefined) {
      if (i === 0 || !isValidPreMultiplierToken(rawTokens, i - 1)) {
        return {
          amount: null,
          amountPaise: null,
          isAmbiguous: false,
          isRejected: true,
          rejectPrompt: 'Kripya poori rashi batayein (kitne sau ya hazaar rupaye?).',
        };
      }
    }
  }

  interface Chunk {
    tokens: string[];
    startIndex: number;
    endIndex: number;
    value: number;
    unit: number;
  }

  const chunks: Chunk[] = [];
  let i = 0;

  while (i < rawTokens.length) {
    if (!isNumberToken(rawTokens, i)) {
      i++;
      continue;
    }

    const chunkStart = i;
    const chunkTokens: string[] = [];

    // Check for fraction prefix: "saadhe", "sadhe", "साढ़े"
    const tokLower = rawTokens[i].toLowerCase();
    if (tokLower === 'saadhe' || tokLower === 'sadhe' || tokLower === 'साढ़े') {
      chunkTokens.push(rawTokens[i]);
      i++;
      if (i < rawTokens.length && isNumberToken(rawTokens, i)) {
        chunkTokens.push(rawTokens[i]);
        i++;
      }
      if (i < rawTokens.length && isNumberToken(rawTokens, i) && MULTIPLIERS[rawTokens[i].toLowerCase()]) {
        chunkTokens.push(rawTokens[i]);
        i++;
      }
    } else if (FRACTIONS[tokLower]) {
      chunkTokens.push(rawTokens[i]);
      i++;
      if (i < rawTokens.length && isNumberToken(rawTokens, i) && MULTIPLIERS[rawTokens[i].toLowerCase()]) {
        chunkTokens.push(rawTokens[i]);
        i++;
      }
    } else {
      chunkTokens.push(rawTokens[i]);
      i++;
      // Check if followed by multiplier: "paanch sau", "do hazaar", "5 sau", etc.
      if (i < rawTokens.length && isNumberToken(rawTokens, i) && MULTIPLIERS[rawTokens[i].toLowerCase()]) {
        chunkTokens.push(rawTokens[i]);
        i++;
      }
    }

    const val = parseTokenSpan(chunkTokens);
    if (val !== null && val > 0) {
      const lastTok = chunkTokens[chunkTokens.length - 1].toLowerCase();
      const unit = MULTIPLIERS[lastTok] || (/^\d+k$/i.test(lastTok) ? 1000 : 1);
      chunks.push({
        tokens: chunkTokens,
        startIndex: chunkStart,
        endIndex: i - 1,
        value: val,
        unit,
      });
    }
  }

  // Combine chunks only if there is a valid descending continuation relationship.
  // Adjacent chunks with no conjunction or joined by "aur" must NEVER be summed if they are not a continuation.
  const mergedSpans: Chunk[] = [];
  let cIdx = 0;

  while (cIdx < chunks.length) {
    let current = chunks[cIdx];

    while (cIdx + 1 < chunks.length) {
      const next = chunks[cIdx + 1];

      // Check if directly adjacent (NO words in between)
      const isDirectlyAdjacent = next.startIndex === current.endIndex + 1;

      // Check if joined by "aur" / "and" / "और"
      const isDirectlyJoinedByAur =
        next.startIndex === current.endIndex + 2 &&
        ['aur', 'and', 'और'].includes(rawTokens[current.endIndex + 1].toLowerCase());

      if (isDirectlyAdjacent || isDirectlyJoinedByAur) {
        const isValidContinuation =
          current.unit > 1 &&
          next.unit < current.unit &&
          next.value < current.unit;

        if (isValidContinuation) {
          const connectorTokens = isDirectlyJoinedByAur ? [rawTokens[current.endIndex + 1]] : [];
          current = {
            tokens: [...current.tokens, ...connectorTokens, ...next.tokens],
            startIndex: current.startIndex,
            endIndex: next.endIndex,
            value: current.value + next.value,
            unit: next.unit,
          };
          cIdx++;
        } else {
          // Adjacent spans with no valid continuation relationship!
          // Rule:
          // Identical adjacent spans = likely speech-recognition repeat. Ask "Kul kitna: 500 ya 1000?"
          // Different adjacent spans: ask a clarifying question. Never return the sum.
          const sum = current.value + next.value;
          return {
            amount: null,
            amountPaise: null,
            isAmbiguous: true,
            ambiguityPrompt: `Kul kitna: ${current.value} ya ${sum}?`,
            isRejected: false,
          };
        }
      } else {
        break;
      }
    }

    mergedSpans.push(current);
    cIdx++;
  }

  const values: number[] = mergedSpans.map((s) => s.value).filter((v) => v > 0);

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

// Convert numbers to Hindi phonetic words for natural voice readout
export function numberToHindiWords(amount: number): string {
  if (!amount || isNaN(amount)) return 'shunya';
  const integerPart = Math.floor(amount);
  const decimalPart = Math.round((amount - integerPart) * 100);

  const units: Record<number, string> = {
    0: 'shunya', 1: 'ek', 2: 'do', 3: 'teen', 4: 'chaar', 5: 'paanch',
    6: 'chheh', 7: 'saat', 8: 'aath', 9: 'nau', 10: 'das',
    11: 'gyarah', 12: 'barah', 13: 'terah', 14: 'chaudah', 15: 'pandrah',
    16: 'solah', 17: 'satrah', 18: 'atharah', 19: 'unnis', 20: 'bees',
    21: 'ikkees', 22: 'baees', 23: 'teis', 24: 'chaubees', 25: 'pachees',
    26: 'chhabees', 27: 'sattaees', 28: 'athaees', 29: 'untees', 30: 'tees',
    31: 'ikatees', 32: 'battees', 33: 'tentees', 34: 'chautees', 35: 'paintees',
    36: 'chhattees', 37: 'saintees', 38: 'adhtees', 39: 'untalees', 40: 'chalees',
    41: 'iktalees', 42: 'bayalees', 43: 'tentalees', 44: 'chawalees', 45: 'paintalees',
    46: 'chhiyalees', 47: 'saintalees', 48: 'adhtalees', 49: 'unchaas', 50: 'pachas',
    51: 'ikyawan', 52: 'baawan', 53: 'tirpan', 54: 'chauwan', 55: 'pachpan',
    56: 'chhappan', 57: 'sattawan', 58: 'athawan', 59: 'unsath', 60: 'saath',
    61: 'iksath', 62: 'baasath', 63: 'tirsath', 64: 'chausath', 65: 'painsath',
    66: 'chhiyasath', 67: 'sarsath', 68: 'adhsath', 69: 'unhattar', 70: 'sattar',
    71: 'ikhattar', 72: 'bahattar', 73: 'tihattar', 74: 'chauhattar', 75: 'pachhattar',
    76: 'chhihattar', 77: 'sathattar', 78: 'athahattar', 79: 'unasi', 80: 'assi',
    81: 'ikyasi', 82: 'byasi', 83: 'tirasi', 84: 'chaurasi', 85: 'pachasi',
    86: 'chhiyasi', 87: 'satasi', 88: 'athasi', 89: 'nawasi', 90: 'nabbe',
    91: 'ikyanve', 92: 'baanve', 93: 'tiranve', 94: 'chauranve', 95: 'pachanve',
    96: 'chhiyanve', 97: 'santanve', 98: 'anthanve', 99: 'ninyanve',
  };

  const convertTwoDigits = (n: number): string => {
    return units[n] || String(n);
  };

  const parts: string[] = [];
  let rem = integerPart;

  if (rem >= 10000000) {
    const cr = Math.floor(rem / 10000000);
    parts.push(`${convertTwoDigits(cr)} crore`);
    rem %= 10000000;
  }
  if (rem >= 100000) {
    const lk = Math.floor(rem / 100000);
    parts.push(`${convertTwoDigits(lk)} lakh`);
    rem %= 100000;
  }
  if (rem >= 1000) {
    const th = Math.floor(rem / 1000);
    parts.push(`${convertTwoDigits(th)} hazaar`);
    rem %= 1000;
  }
  if (rem >= 100) {
    const hu = Math.floor(rem / 100);
    parts.push(`${convertTwoDigits(hu)} sau`);
    rem %= 100;
  }
  if (rem > 0) {
    parts.push(convertTwoDigits(rem));
  }

  let result = parts.length > 0 ? parts.join(' ') : 'shunya';

  if (decimalPart > 0) {
    result += ` point ${convertTwoDigits(decimalPart)}`;
  }

  return result;
}

const DEV_TO_ROMAN_MAP: Record<string, string> = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
  'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
  'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  'ं': 'n', '्': '',
};

export function transliterateDevanagari(str: string): string {
  return str
    .normalize('NFC')
    .split('')
    .map((ch) => (DEV_TO_ROMAN_MAP[ch] !== undefined ? DEV_TO_ROMAN_MAP[ch] : ch))
    .join('');
}

export function stripHonorifics(str: string): string {
  return str
    .replace(/\b(ji|bhai|sir|sahab|saheb|seth|sethji|shri|shree|madam|bhaiya|जी|भाई|सर|साहब)\b/gi, '')
    .trim();
}

export interface CustomerExtractionResult {
  customerName?: string;
  matchedCustomer?: Customer;
  caseMarker?: 'ko' | 'ne' | 'se' | 'ka' | 'none';
  isNew: boolean;
  isAmbiguousCustomer?: boolean;
  candidateNames?: string[];
}

export function extractCustomerName(
  rawText: string,
  knownCustomers: Customer[]
): CustomerExtractionResult {
  const normalizedRaw = stripHonorifics(rawText.normalize('NFC'));
  const textLower = normalizedRaw.toLowerCase();
  const textTransliterated = transliterateDevanagari(textLower);

  // 1. Search against known customers (checking aliases, full name, transliteration, and first name)
  const candidateMatches: Customer[] = [];

  for (const cust of knownCustomers) {
    const cName = cust.name.toLowerCase().normalize('NFC');
    const cTranslit = transliterateDevanagari(cName);
    const cFirst = cName.split(/\s+/)[0];
    const cFirstTranslit = transliterateDevanagari(cFirst);

    let isMatch = false;

    // Check aliases
    if (cust.aliases && cust.aliases.length > 0) {
      for (const alias of cust.aliases) {
        const aNorm = alias.toLowerCase().normalize('NFC');
        const aRegex = new RegExp(`(?:^|\\s|[\\u0900-\\u097F])${aNorm}(?:$|\\s|[\\u0900-\\u097F]|\\b)`, 'i');
        if (aRegex.test(textLower)) {
          isMatch = true;
          break;
        }
      }
    }

    // Check full name in Roman or transliterated
    if (!isMatch) {
      if (
        new RegExp(`\\b${cName}\\b`, 'i').test(textLower) ||
        new RegExp(`\\b${cTranslit}\\b`, 'i').test(textTransliterated)
      ) {
        isMatch = true;
      }
    }

    // Check first name if length > 2
    if (!isMatch && cFirst.length > 2) {
      if (
        new RegExp(`\\b${cFirst}\\b`, 'i').test(textLower) ||
        new RegExp(`\\b${cFirstTranslit}\\b`, 'i').test(textTransliterated)
      ) {
        isMatch = true;
      }
    }

    if (isMatch) {
      candidateMatches.push(cust);
    }
  }

  // If multiple customers match, do not pick one! Return ambiguity
  if (candidateMatches.length > 1) {
    return {
      isAmbiguousCustomer: true,
      candidateNames: candidateMatches.map((c) => c.name),
      isNew: false,
      caseMarker: 'none',
    };
  }

  if (candidateMatches.length === 1) {
    const cust = candidateMatches[0];
    // Find case marker directly after the customer name or alias in text
    let marker: CustomerExtractionResult['caseMarker'] = 'none';
    const cName = cust.name.toLowerCase().normalize('NFC');
    const cFirst = cName.split(/\s+/)[0];
    const allAliases = [cName, cFirst, ...(cust.aliases || []).map((a) => a.toLowerCase().normalize('NFC'))];

    for (const alias of allAliases) {
      const match =
        textLower.match(new RegExp(`(?:^|\\s|[\\u0900-\\u097F])${alias}\\s+(ko|ne|se|ka|ki|ke|को|ने|से|का|की|के)(?:$|\\s|[\\u0900-\\u097F]|\\b)`, 'i')) ||
        textTransliterated.match(new RegExp(`(?:^|\\s)${alias}\\s+(ko|ne|se|ka|ki|ke)(?:$|\\s|\\b)`, 'i'));
      if (match) {
        const m = match[1].toLowerCase();
        if (m === 'ko' || m === 'को') marker = 'ko';
        else if (m === 'ne' || m === 'ने') marker = 'ne';
        else if (m === 'se' || m === 'से') marker = 'se';
        else if (m === 'ka' || m === 'ki' || m === 'ke' || m === 'का' || m === 'की' || m === 'के') marker = 'ka';
        break;
      }

      // Check preposition before customer: "to Amit", "from Amit"
      const preMatch = textLower.match(new RegExp(`(?:^|\\s)(to|from)\\s+${alias}(?:$|\\s|'s|\\b)`, 'i'));
      if (preMatch) {
        const m = preMatch[1].toLowerCase();
        if (m === 'to') marker = 'ko';
        else if (m === 'from') marker = 'se';
        break;
      }

      // Check "Rahul owes"
      if (new RegExp(`(?:^|\\s)${alias}\\s+(?:owes|owe)\\b`, 'i').test(textLower)) {
        marker = 'ko';
        break;
      }
    }

    return {
      customerName: cust.name,
      matchedCustomer: cust,
      caseMarker: marker,
      isNew: false,
    };
  }

  // 2. Extract using Hindi & English grammatical markers
  const markerPatterns = [
    { regex: /([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)\s+(?:ko|को)\b/i, marker: 'ko' as const },
    { regex: /([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)\s+(?:ne|ने)\b/i, marker: 'ne' as const },
    { regex: /([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)\s+(?:se|से)\b/i, marker: 'se' as const },
    { regex: /([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)\s+(?:ka|ki|ke|का|की|के)\b/i, marker: 'ka' as const },
    { regex: /(?:udhaar\s+to|credit\s+to|\bto)\s+([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)(?:\s+(?:account|khata|khate))?/i, marker: 'ko' as const },
    { regex: /(?:payment\s+from|received\s+from|\bfrom)\s+([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)/i, marker: 'se' as const },
    { regex: /([a-zA-Z\u0900-\u097F]+)\s+(?:paid|gives|pays|returned|gave\s+back)\b/i, marker: 'ne' as const },
    { regex: /([a-zA-Z\u0900-\u097F]+)\s+(?:owes|owe)\b/i, marker: 'ko' as const },
    { regex: /(?:customer|grahak)\s+([a-zA-Z\u0900-\u097F]+)/i, marker: 'none' as const },
  ];

  const stopWords = new Set([
    'aaj', 'kal', 'parson', 'kitna', 'kitne', 'sabse', 'zyada', 'kiska', 'uska',
    'mera', 'apna', 'karo', 'kar', 'do', 'diya', 'diye', 'rupaye', 'rupees', 'rs',
    'udhaar', 'jama', 'account', 'mein', 'show', 'dikhao', 'list', 'check', 'total',
    'bhai', 'ji', 'sir', 'madam', 'grahak', 'customer', 'shree', 'shri', 'haan', 'nahi',
    'paid', 'payment', 'cash', 'रुपये', 'रुपए', 'उधार', 'वापस'
  ]);

  for (const item of markerPatterns) {
    const match = normalizedRaw.match(item.regex);
    if (match && match[1]) {
      const candidate = match[1].trim();
      const firstWord = candidate.toLowerCase().split(' ')[0];
      if (!stopWords.has(firstWord) && candidate.length >= 2) {
        const formatted = candidate
          .split(' ')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(' ');
        return {
          customerName: formatted,
          caseMarker: item.marker,
          isNew: true,
        };
      }
    }
  }

  return { isNew: true, caseMarker: 'none' };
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

  // Zero-debt statement: "Rahul owes me nothing" -> CHECK_BALANCE or ask, never ADD_CREDIT
  const isZeroDebtStatement =
    /\bowes\s+(?:me\s+)?(?:nothing|zero|nil|shunya|no\s+money)\b/i.test(lower) ||
    /\b(?:nothing|zero|nil)\s*(?:owed|due|baaki)\b/i.test(lower) ||
    /\b(?:baaki|udhaar)\s*(?:kuch\s*nahi|zero|shunya|nahi)\s*hai\b/i.test(lower);

  if (isZeroDebtStatement) {
    const custRes = extractCustomerName(text, knownCustomers);
    const cName = custRes.matchedCustomer?.name || custRes.customerName;
    return {
      intent: 'CHECK_BALANCE',
      customerName: cName,
      matchedCustomer: custRes.matchedCustomer,
      rawText: text,
      confidence: 0.9,
      requiresConfirmation: false,
      proposedReply: custRes.matchedCustomer
        ? `${custRes.matchedCustomer.name} ka hisab dekh rahe hain.`
        : 'Kripya customer ka naam batayein.',
    };
  }

  // Extract amount details using tokenizer
  const amountDetails = extractAmountsDetails(text);

  // If multi-amount ambiguity detected (including non-continuation "aur" like "paanch sau aur do sau", "100 aur 200")
  if (amountDetails.isAmbiguous) {
    return {
      intent: 'UNKNOWN',
      rawText: text,
      confidence: 0,
      requiresConfirmation: false,
      clarificationPrompt: amountDetails.ambiguityPrompt || 'Kripya ek baar mein ek hi entry boliye.',
      proposedReply: amountDetails.ambiguityPrompt || 'Kripya ek baar mein ek hi grahak ka hisab boliye.',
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

  // Shopkeeper owes customer: "I owe Rahul 600", "main Rahul ko 600 dena hai"
  // Shopkeeper liability is NOT customer udhaar. Return clarifying question.
  const isShopkeeperOwes =
    /\bi\s+owe\b/i.test(lower) ||
    /\b(?:main|maine|mujhe|mere\s*ko|hum|humne|humein)\s+.*?\b(?:ko)\b.*?\b(?:dena\s+hai|dena\s+padega|chukana\s+hai|banta\s+hai)\b/i.test(lower) ||
    /\bmain\s+[a-zA-Z\u0900-\u097F]+\s+ko\s+.*?\bdena\s+hai\b/i.test(lower);

  if (isShopkeeperOwes) {
    const custRes = extractCustomerName(text, knownCustomers);
    const cName = custRes.matchedCustomer?.name || custRes.customerName || 'customer';
    return {
      intent: 'UNKNOWN',
      customerName: custRes.matchedCustomer?.name || custRes.customerName,
      matchedCustomer: custRes.matchedCustomer,
      amount: amountDetails.amount || undefined,
      amountPaise: amountDetails.amountPaise || undefined,
      rawText: text,
      confidence: 0.3,
      requiresConfirmation: false,
      clarificationPrompt: `Aapko ${cName} ko paise dene hain? DukaanSaathi sirf customer ka udhaar/jama likhta hai. Kripya confirm karein.`,
      proposedReply: `Aapko ${cName} ko paise dene hain? Kripya confirm karein.`,
    };
  }

  // "Paid 500 to Rahul": Ambiguous who paid whom -> ask who paid whom
  // "Received 500 from Rahul" stays a payment
  const isPaidTo =
    /^\s*paid\b.*?\bto\b/i.test(lower) ||
    /\bpaid\s+\d+.*?\bto\b/i.test(lower) ||
    /\bpaid\b.*?\bto\s+[a-zA-Z\u0900-\u097F]+/i.test(lower);

  if (isPaidTo) {
    const custRes = extractCustomerName(text, knownCustomers);
    const cName = custRes.matchedCustomer?.name || custRes.customerName || 'customer';
    return {
      intent: 'UNKNOWN',
      customerName: custRes.matchedCustomer?.name || custRes.customerName,
      matchedCustomer: custRes.matchedCustomer,
      amount: amountDetails.amount || undefined,
      amountPaise: amountDetails.amountPaise || undefined,
      rawText: text,
      confidence: 0.3,
      requiresConfirmation: false,
      clarificationPrompt: `Kisne kisko payment di? Aapne ${cName} ko diye ya ${cName} ne aapko diye?`,
      proposedReply: `Kisne kisko payment di? Aapne ${cName} ko diye ya ${cName} ne aapko diye?`,
    };
  }

  // Check for negation near transaction verbs: "nahi dena", "wapas nahi kiye", "nahi diya", "mat karo",
  // "dia nahi", "de di nahi", "add mat karo", "jod mat do", etc.
  const isNegated =
    // Negation word directly preceding verb
    /(?:nahi|nahin|mat|not)\s*(?:diya|diye|dia|de\s*di|de\s*dia|de\s*diye|de\s*dee|dena|do|kiye|kiya|karna|karo|kar\s*do|likho|likh|likhna|chahiye|lena|mile|mila|wapas|add|jod)/i.test(lower) ||
    // Verb directly preceding negation word: "dia nahi", "de di nahi", "diye nahi", "diya nahi", "add nahi", "jod nahi"
    /(?:diya|diye|dia|de\s*di|de\s*dia|de\s*diye|de\s*dee|kiye|kiya|dena|do|karna|karo|likh|likho|likhna|wapas|jama|udhaar|credit)\s*(?:nahi|nahin|mat|not)/i.test(lower) ||
    // Verb with embedded negation: "add mat karo", "add nahi karo", "jod mat do", "jod nahi do"
    /\b(?:add|jod|likh|de)\s*(?:nahi|nahin|mat|not)\s*(?:karo|kar|kar\s*do|do|diya|dia|diye|dena)?/i.test(lower) ||
    // General negation near udhaar/jama/credit/wapas
    /(?:nahi|nahin|mat|not)\s*(?:udhaar|jama|credit|wapas)/i.test(lower) ||
    /(?:wapas|jama|udhaar|credit)\s*(?:nahi|nahin|mat|not)/i.test(lower);

  if (isNegated) {
    return {
      intent: 'UNKNOWN',
      rawText: text,
      confidence: 0.4,
      requiresConfirmation: false,
      clarificationPrompt: 'Aapne mana kiya hai ya entry nahi karni? Kripya saaf batayein.',
      proposedReply: 'Entry cancel karni hai ya kuch aur likhna hai?',
    };
  }

  const custExtraction = extractCustomerName(text, knownCustomers);
  const hasCustomer = Boolean(custExtraction.customerName || custExtraction.matchedCustomer);

  // Update amount command during confirmation, e.g. "700 kar do", "saat sau kar do", "nahi nahi, 700 kar do"
  // Must NOT trigger if customer name is present or transaction verbs are present
  const isUpdateAmount =
    !isNegated &&
    !hasCustomer &&
    !/(?:udhaar|credit|jama|baaki|hisab|add|jod|likh|ko|ne|se|dia|diye|diya)/i.test(lower) &&
    (/(?:amount|rupaye|rupees|paise)\s*.*?(?:kar\s*do|karo|change)/i.test(lower) ||
      /(?:nahi|not)[^\w\d]*(?:nahi)?[^\w\d]*.*?(?:kar\s*do|karo)/i.test(lower) ||
      /^(?:amount|change\s+to\s+)?(?:nahi\s+)?(?:[a-zA-Z\d\s]+)\s+(?:kar\s*do|karo)$/i.test(lower));

  if (isUpdateAmount && amountDetails.amount) {
    const hindiWords = numberToHindiWords(amountDetails.amount);
    return {
      intent: 'UPDATE_AMOUNT',
      amount: amountDetails.amount,
      amountPaise: amountDetails.amountPaise!,
      rawText: text,
      confidence: 0.95,
      requiresConfirmation: true,
      proposedReply: `Amount badal kar ${hindiWords} rupaye (${amountDetails.amount.toLocaleString('en-IN')}) kar doon?`,
    };
  }

  // Confirmation-state commands:
  // "Haan", "Haan kar do", "Save karo", "Confirm"
  // Note: Only if the whole utterance is short and nothing else meaningful follows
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

  // Check balance query: "Deepak ka hisab dikhao", "Deepak ka hisab batao", "अमित का हिसाब बताओ", etc.
  if (
    /(kitna|kitne|कितना|कितने)\s*(udhaar|baaki|baki|paisa|rupaye|balance|उधार|बाकी|रुपये)/i.test(lower) ||
    /(balance\s*(check|batao|dikhao|kitna)|how\s*much\s*(does|owe|due))/i.test(lower) ||
    /(hisab|hisab-kitab|khata|हिसाब|खाता)\s*(dikhao|batao|dikhayein|bataiye|dekho|check|दिखाओ|बताओ|दिखाइए|बताइए)/i.test(lower) ||
    /(?:ka|ki|ke|का|की|के)\s*(?:hisab|हिसाब)/i.test(lower)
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

  // Determine Direction (Credit vs Payment) using Case Markers and Verbs
  const customerResult = extractCustomerName(text, knownCustomers);
  if (customerResult.isAmbiguousCustomer && customerResult.candidateNames) {
    return {
      intent: 'UNKNOWN',
      rawText: text,
      confidence: 0.3,
      requiresConfirmation: false,
      clarificationPrompt: `${customerResult.candidateNames.join(' ya ')}?`,
      proposedReply: `Aap kiske liye entry karna chahte hain? ${customerResult.candidateNames.join(' ya ')}?`,
    };
  }

  const { customerName, matchedCustomer, caseMarker } = customerResult;
  const amount = amountDetails.amount;
  const amountPaise = amountDetails.amountPaise;

  // Repayment indicators:
  // "X ne ... diye", "X ne ... wapas kiye", "X se ... mile", "X paid", "received from X", "returned", "gave back", "dia", "de di"
  const isNeDiye =
    caseMarker === 'ne' &&
    /(?:diye|diya|dia|de\s*diye|de\s*diya|de\s*dia|de\s*di|de\s*dee|chuka|bhara|bhare|दिए|दिया|दी|किए|किया)/i.test(lower);
  const isSeMile = caseMarker === 'se' && /(?:mile|mila|paaye|received|मिले|मिला)/i.test(lower);
  const isEnglishPayment = /\b(?:paid|pays|received\s+from|gave\s+back|returned|payment\s+from)\b/i.test(lower);
  const isExplicitPaymentWord = /(?:wapas|jama|lautaye|lautaya|chuka|\bpay\b|\bpays\b|\bpaid\b|\bpayment\b|वापस|जमा|चुका|वापिस)/i.test(lower);

  const isPayment = isNeDiye || isSeMile || isEnglishPayment || isExplicitPaymentWord;

  // Credit indicators:
  // "X ko ... diye", "X ko ... udhaar", "credit to X", "add kar do", "add karo", "jod do", "owes"
  const isKoDiye = caseMarker === 'ko' && /(?:diye|diya|dia|de\s*do|de\s*diya|de\s*dia|दिए|दिया)/i.test(lower);
  const isExplicitCreditWord =
    /(?:udhaar|credit|उधार)\b/i.test(lower) ||
    /\b(?:add\s*(?:kar\s*do|karo|karna|kariye|kijiye)|jod\s*(?:do|karo|de|dijiye|dena)|likh\s*(?:do|lo|karo|dijiye|dena))\b/i.test(lower) ||
    /(?:khate|account)\s*mein\s*(?:jod|likh|add|daal)/i.test(lower) ||
    /\b(?:add|credit)\b.*?\b(?:to|into|in)\b/i.test(lower) ||
    /^\s*add\b/i.test(lower) ||
    /\b(?:owes|owe)\b/i.test(lower);

  const isCredit = (isKoDiye || isExplicitCreditWord || (caseMarker === 'ko' && !isPayment)) && !isPayment;

  // Confidence calculation based on features extracted
  let confidence = 0.5;
  if (matchedCustomer) confidence += 0.25;
  else if (customerName) confidence += 0.15;
  if (amount) confidence += 0.2;
  if (isPayment || isCredit) confidence += 0.05;

  if (isPayment) {
    if (!amount) {
      return {
        intent: 'RECORD_PAYMENT',
        customerName: matchedCustomer?.name || customerName,
        matchedCustomer,
        rawText: text,
        confidence,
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
        confidence,
        requiresConfirmation: false,
        clarificationPrompt: `₹${amount.toLocaleString('en-IN')} kis customer ne jama kiye hain?`,
        proposedReply: 'Kripya customer ka naam batayein.',
      };
    }

    const cName = matchedCustomer?.name || customerName!;
    const hindiWords = numberToHindiWords(amount);
    return {
      intent: 'RECORD_PAYMENT',
      customerName: cName,
      matchedCustomer,
      amount: amount || undefined,
      amountPaise: amountPaise || undefined,
      rawText: text,
      confidence,
      requiresConfirmation: true,
      proposedReply: `${cName} ne ${hindiWords} rupaye (${amount.toLocaleString('en-IN')}) jama kiye hain. Kya unke account mein entry save kar doon?`,
    };
  }

  // Direction guessing prevention: if neither credit nor payment was explicitly signaled,
  // do not guess ADD_CREDIT. Return clarifying question.
  if (!isCredit && !isPayment) {
    if ((customerName || matchedCustomer) && amount) {
      const cName = matchedCustomer?.name || customerName!;
      const promptName = matchedCustomer
        ? (lower.includes(matchedCustomer.name.toLowerCase()) ? matchedCustomer.name : matchedCustomer.name.split(' ')[0])
        : customerName!;
      return {
        intent: 'UNKNOWN',
        customerName: cName,
        matchedCustomer,
        amount: amount || undefined,
        amountPaise: amountPaise || undefined,
        rawText: text,
        confidence: 0.4,
        requiresConfirmation: false,
        clarificationPrompt: `${promptName} ko udhaar likhna hai ya ${promptName} ne jama kiye?`,
        proposedReply: `${promptName} ko udhaar likhna hai ya ${promptName} ne jama kiye?`,
      };
    }
  }

  if (isCredit) {
    if (!amount) {
      return {
        intent: 'ADD_CREDIT',
        customerName: matchedCustomer?.name || customerName,
        matchedCustomer,
        rawText: text,
        confidence,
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
        confidence,
        requiresConfirmation: false,
        clarificationPrompt: `₹${amount.toLocaleString('en-IN')} ka udhaar kis customer ke naam likhna hai?`,
        proposedReply: 'Kripya customer ka naam batayein.',
      };
    }

    const cName = matchedCustomer?.name || customerName!;
    const hindiWords = numberToHindiWords(amount);
    return {
      intent: 'ADD_CREDIT',
      customerName: cName,
      matchedCustomer,
      amount: amount || undefined,
      amountPaise: amountPaise || undefined,
      rawText: text,
      confidence,
      requiresConfirmation: true,
      proposedReply: `${cName} ke account mein ${hindiWords} rupaye (${amount.toLocaleString('en-IN')}) udhaar add kar doon?`,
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
