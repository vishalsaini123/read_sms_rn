export type TransactionType = 'debit' | 'credit';

export type ExpenseCategory =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'bills'
  | 'entertainment'
  | 'health'
  | 'education'
  | 'travel'
  | 'personal'
  | 'other';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  date: string; // ISO date string
  bankName?: string;
  accountSuffix?: string;
  description: string;
  category: ExpenseCategory;
  source: 'sms' | 'manual';
  smsId?: string;
  createdAt: string;
}

export interface BankBalance {
  bankName: string;
  balance: number;
  lastUpdated: string;
}

export interface ParsedSMS {
  amount: number;
  type: TransactionType;
  date: string;
  bankName: string;
  accountSuffix?: string;
  description: string;
  rawMessage: string;
  smsId: string;
}

export interface OtpMessage {
  id: string;
  bankName: string;
  accountSuffix?: string;
  otp: string;
  message: string;
  receivedAt: string;
}

export interface BankAccountMapping {
  id: string;
  bankName: string;
  accountSuffix: string;
  label: string;
  updatedAt: string;
}

export interface AppSettings {
  onboardingComplete: boolean;
  smsPermissionGranted: boolean;
  biometricEnabled: boolean;
  passcode?: string;
  cloudSyncEnabled?: boolean;
  firebaseProjectId?: string;
  firebaseApiKey?: string;
  driveBackupEnabled?: boolean;
  googleWebClientId?: string;
}

export interface SmsMessage {
  _id: string;
  address: string;
  body: string;
  date: string;
  date_sent?: string;
  read?: boolean;
  status?: number;
  type?: number;
}
