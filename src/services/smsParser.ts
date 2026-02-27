import type {ParsedSMS, TransactionType} from '../types';

const BANK_SENDERS = [
  'AXISBK',
  'HDFCBK',
  'ICICIB',
  'SBIIN',
  'YESBNK',
  'KOTAKB',
  'IDFCBK',
  'PNBSMS',
  'BOMBKS',
  'INDUSB',
  'FEDBKS',
  'UTIBKS',
  'CITIBN',
  'BARBMS',
  'CANBKS',
  'UNIONB',
  'BANDHAN',
  'PAYTM',
  'UPI',
  'RBI',
  'VKAXISB',
  'VKHDFCB',
  'VM-AXIS',
  'VM-HDFC',
  'VM-ICICI',
  'AD-AXIS',
  'AD-HDFC',
  'INDBANK',
];

const AMOUNT_PATTERNS = [
  /(?:Rs\.?|INR|₹)\s*([\d,]+(?:\.\d{2})?)/gi,
  /(?:debited|credited|withdrawn|deposited)\s*(?:of)?\s*(?:Rs\.?|INR|₹)?\s*([\d,]+(?:\.\d{2})?)/gi,
  /(?:amt|amount)\s*[:\s]\s*(?:Rs\.?|INR|₹)?\s*([\d,]+(?:\.\d{2})?)/gi,
  /([\d,]+(?:\.\d{2})?)\s*(?:rs|inr|rupees?)/gi,
];

const DEBIT_KEYWORDS = [
  'debited',
  'withdrawn',
  'deducted',
  'paid',
  'spent',
  'purchase',
  'purchased',
  'transfer out',
  'sent',
  'withdrawal',
  'atm',
  'upi',
  'debit',
  'purchase of',
  'purchase on',
];

const CREDIT_KEYWORDS = [
  'credited',
  'deposited',
  'received',
  'refund',
  'transfer in',
  'salary',
  'credit',
  'received from',
];

const OTP_KEYWORDS = [
  'otp',
  'one time password',
  'verification',
  'auth code',
  'authorization code',
];

function extractAccountSuffix(text: string): string | null {
  const patterns = [
    /(?:a\/?c|acct|account)\s*(?:no\.?|number|#)?\s*[*xX]{0,4}(\d{3,6})/i,
    /(?:xx|x{2,}|[*]{2,})\s*(\d{3,6})/i,
    /ending\s*(\d{3,6})/i,
    /last\s*(\d{3,6})\s*digits/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) return match[1];
  }
  return null;
}

function extractOtp(text: string): string | null {
  const lower = text.toLowerCase();
  if (!OTP_KEYWORDS.some((kw) => lower.includes(kw))) return null;
  const match = text.match(/\b(\d{4,8})\b/);
  return match?.[1] ?? null;
}

function parseAmount(text: string): number | null {
  const cleanText = text.replace(/\s+/g, ' ');
  for (const pattern of AMOUNT_PATTERNS) {
    const match = pattern.exec(cleanText);
    if (match && match[1]) {
      const amount = parseFloat(match[1].replace(/,/g, ''));
      if (!isNaN(amount) && amount > 0 && amount < 100000000) {
        return amount;
      }
    }
  }
  const fallback = cleanText.match(/[\d,]+\.?\d{0,2}/g);
  if (fallback) {
    const amounts = fallback
      .map((s) => parseFloat(s.replace(/,/g, '')))
      .filter((n) => !isNaN(n) && n > 10 && n < 100000000);
    return amounts.length > 0 ? Math.max(...amounts) : null;
  }
  return null;
}

function detectType(text: string): TransactionType {
  const lower = text.toLowerCase();
  for (const kw of DEBIT_KEYWORDS) {
    if (lower.includes(kw)) return 'debit';
  }
  for (const kw of CREDIT_KEYWORDS) {
    if (lower.includes(kw)) return 'credit';
  }
  if (lower.includes('balance') && lower.includes('after')) {
    const afterIdx = lower.indexOf('after');
    const afterPart = lower.substring(afterIdx);
    if (
      afterPart.includes('debit') ||
      afterPart.includes('withdrawal') ||
      afterPart.includes('debited')
    ) {
      return 'debit';
    }
  }
  return 'debit';
}

function parseDate(text: string): string {
  const today = new Date();
  const datePatterns = [
    /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/,
    /(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{2,4})/i,
    /(\d{1,2})\s+(\d{1,2})\s+(\d{2,4})/,
    /(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/,
  ];

  const months: Record<string, number> = {
    jan: 0,
    feb: 1,
    mar: 2,
    apr: 3,
    may: 4,
    jun: 5,
    jul: 6,
    aug: 7,
    sep: 8,
    oct: 9,
    nov: 10,
    dec: 11,
  };

  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      let year: number, month: number, day: number;
      if (pattern.source.includes('jan|feb')) {
        day = parseInt(match[1], 10);
        month = months[match[2].toLowerCase().slice(0, 3)] ?? 0;
        year = parseInt(match[3], 10);
      } else if (match[1].length === 4) {
        year = parseInt(match[1], 10);
        month = parseInt(match[2], 10) - 1;
        day = parseInt(match[3], 10);
      } else {
        day = parseInt(match[1], 10);
        month = parseInt(match[2], 10) - 1;
        year = parseInt(match[3], 10);
        if (year < 100) year += 2000;
      }
      const d = new Date(year, month, day);
      if (!isNaN(d.getTime())) {
        return d.toISOString().split('T')[0];
      }
    }
  }

  return today.toISOString().split('T')[0];
}

function getBankName(sender: string): string {
  const upper = sender.toUpperCase().replace(/\s/g, '');
  for (const bank of BANK_SENDERS) {
    if (upper.includes(bank)) {
      const name = bank.replace(/^VK|^VM|^AD|^INDBANK/, '');
      return name || bank;
    }
  }
  return sender.length > 0 ? sender : 'Unknown';
}

export function isBankSms(sender: string): boolean {
  const upper = sender.toUpperCase().replace(/\s/g, '');
  return BANK_SENDERS.some((b) => upper.includes(b)) || /^\d{5,6}$/.test(sender);
}

export function parseSms(sender: string, body: string, smsId: string): ParsedSMS | null {
  if (!isBankSms(sender)) return null;

  const amount = parseAmount(body);
  if (!amount || amount < 1) return null;

  const type = detectType(body);
  const date = parseDate(body);
  const bankName = getBankName(sender);
  const accountSuffix = extractAccountSuffix(body);

  let description = body
    .replace(/Rs\.?\s*[\d,]+\.?\d*/gi, '')
    .replace(/INR\s*[\d,]+\.?\d*/gi, '')
    .replace(/₹\s*[\d,]+\.?\d*/gi, '')
    .replace(/\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);

  if (!description) description = `${type === 'debit' ? 'Debit' : 'Credit'} transaction`;

  return {
    amount,
    type,
    date,
    bankName,
    accountSuffix: accountSuffix || undefined,
    description,
    rawMessage: body,
    smsId,
  };
}

export function parseOtpSms(sender: string, body: string, smsId: string) {
  if (!isBankSms(sender)) return null;
  const otp = extractOtp(body);
  if (!otp) return null;
  return {
    id: `otp_${smsId}`,
    bankName: getBankName(sender),
    accountSuffix: extractAccountSuffix(body) || undefined,
    otp,
    message: body.slice(0, 160),
    receivedAt: new Date().toISOString(),
  };
}
