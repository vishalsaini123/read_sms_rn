import {Platform} from 'react-native';
import type {ParsedSMS} from '../types';
import {parseSms, parseOtpSms} from './smsParser';
import {storage} from '../db/storage';
import {PermissionsAndroid} from 'react-native';

const SMS_PERMISSION = PermissionsAndroid.PERMISSIONS.READ_SMS;

let SmsAndroid: {
  list: (
    filter: string,
    fail: (err: string) => void,
    success: (count: number, list: string) => void
  ) => void;
} | null = null;

if (Platform.OS === 'android') {
  try {
    SmsAndroid = require('react-native-get-sms-android');
  } catch {
    SmsAndroid = null;
  }
}

export async function requestSmsPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  try {
    const granted = await PermissionsAndroid.request(SMS_PERMISSION, {
      title: 'SMS Permission',
      message:
        'This app needs access to read SMS to automatically track your bank transactions.',
      buttonNeutral: 'Ask Me Later',
      buttonNegative: 'Cancel',
      buttonPositive: 'OK',
    });
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch {
    return false;
  }
}

export async function checkSmsPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  try {
    return (
      (await PermissionsAndroid.check(SMS_PERMISSION)) ||
      (await PermissionsAndroid.check('android.permission.RECEIVE_SMS'))
    );
  } catch {
    return false;
  }
}

function listAllSms(): Promise<Array<{_id: string; address: string; body: string; date: string}>> {
  return new Promise((resolve, reject) => {
    if (Platform.OS !== 'android' || !SmsAndroid) {
      resolve([]);
      return;
    }

    const filter = {
      box: 'inbox',
      bodyRegex: '(.*)',
      indexFrom: 0,
      maxCount: 500,
    };

    SmsAndroid.list(
      JSON.stringify(filter),
      (fail) => reject(new Error(fail)),
      (count, smsList) => {
        try {
          const arr = JSON.parse(smsList);
          resolve(Array.isArray(arr) ? arr : []);
        } catch {
          resolve([]);
        }
      }
    );
  });
}

export async function readAndParseSms(): Promise<ParsedSMS[]> {
  const hasPermission = await checkSmsPermission();
  if (!hasPermission) return [];

  try {
    const smsList = await listAllSms();
    const results: ParsedSMS[] = [];

    for (const sms of smsList) {
      const sender = sms.address || '';
      const body = sms.body || '';
      const smsId = String(sms._id || `${sms.date}_${sender}`);

      const parsed = parseSms(sender, body, smsId);
      if (parsed) results.push(parsed);
    }

    return results;
  } catch {
    return [];
  }
}

export async function fetchAndStoreNewTransactions(
  onProgress?: (count: number) => void
): Promise<{added: number; transactions: ParsedSMS[]}> {
  const parsed = await readAndParseSms();
  const processedIds = await storage.getProcessedSmsIds();
  const newOnes = parsed.filter((p) => !processedIds.includes(p.smsId));
  onProgress?.(newOnes.length);
  return {added: newOnes.length, transactions: newOnes};
}

export async function fetchAndStoreOtps(): Promise<number> {
  const hasPermission = await checkSmsPermission();
  if (!hasPermission) return 0;

  try {
    const smsList = await listAllSms();
    const otps = smsList
      .map((sms) => parseOtpSms(sms.address || '', sms.body || '', String(sms._id || sms.date)))
      .filter(Boolean) as Array<ReturnType<typeof parseOtpSms>>;

    const existing = await storage.getOtpMessages();
    const merged = [...otps, ...existing].slice(0, 100);
    await storage.saveOtpMessages(merged);
    return otps.length;
  } catch {
    return 0;
  }
}
