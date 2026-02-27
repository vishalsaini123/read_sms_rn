import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  Transaction,
  BankBalance,
  AppSettings,
  OtpMessage,
  BankAccountMapping,
} from '../types';

const KEYS = {
  TRANSACTIONS: '@sms_reader:transactions',
  BANKS: '@sms_reader:banks',
  SETTINGS: '@sms_reader:settings',
  ONBOARDING: '@sms_reader:onboarding',
  PROCESSED_SMS: '@sms_reader:processed_sms',
  OTP_MESSAGES: '@sms_reader:otp_messages',
  BANK_MAPPINGS: '@sms_reader:bank_mappings',
};

export const storage = {
  async getTransactions(): Promise<Transaction[]> {
    const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  },

  async saveTransactions(transactions: Transaction[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
  },

  async getBanks(): Promise<BankBalance[]> {
    const data = await AsyncStorage.getItem(KEYS.BANKS);
    return data ? JSON.parse(data) : [];
  },

  async saveBanks(banks: BankBalance[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.BANKS, JSON.stringify(banks));
  },

  async getSettings(): Promise<AppSettings> {
    const data = await AsyncStorage.getItem(KEYS.SETTINGS);
    return data
      ? JSON.parse(data)
      : {
          onboardingComplete: false,
          smsPermissionGranted: false,
          biometricEnabled: false,
          cloudSyncEnabled: false,
          driveBackupEnabled: false,
        };
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  async getOnboardingComplete(): Promise<boolean> {
    const data = await AsyncStorage.getItem(KEYS.ONBOARDING);
    return data === 'true';
  },

  async setOnboardingComplete(complete: boolean): Promise<void> {
    await AsyncStorage.setItem(KEYS.ONBOARDING, String(complete));
  },

  async getProcessedSmsIds(): Promise<string[]> {
    const data = await AsyncStorage.getItem(KEYS.PROCESSED_SMS);
    return data ? JSON.parse(data) : [];
  },

  async addProcessedSmsId(id: string): Promise<void> {
    const ids = await this.getProcessedSmsIds();
    if (!ids.includes(id)) {
      ids.push(id);
      await AsyncStorage.setItem(KEYS.PROCESSED_SMS, JSON.stringify(ids));
    }
  },

  async getOtpMessages(): Promise<OtpMessage[]> {
    const data = await AsyncStorage.getItem(KEYS.OTP_MESSAGES);
    return data ? JSON.parse(data) : [];
  },

  async saveOtpMessages(messages: OtpMessage[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.OTP_MESSAGES, JSON.stringify(messages));
  },

  async getBankMappings(): Promise<BankAccountMapping[]> {
    const data = await AsyncStorage.getItem(KEYS.BANK_MAPPINGS);
    return data ? JSON.parse(data) : [];
  },

  async saveBankMappings(mappings: BankAccountMapping[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.BANK_MAPPINGS, JSON.stringify(mappings));
  },

  async clearAll(): Promise<void> {
    await Promise.all(Object.values(KEYS).map((k) => AsyncStorage.removeItem(k)));
  },
};
