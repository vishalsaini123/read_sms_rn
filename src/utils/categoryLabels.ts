import type {ExpenseCategory} from '../types';

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  food: 'Food & Dining',
  transport: 'Transport',
  shopping: 'Shopping',
  bills: 'Bills & Utilities',
  entertainment: 'Entertainment',
  health: 'Health',
  education: 'Education',
  travel: 'Travel',
  personal: 'Personal',
  other: 'Other',
};

export const CATEGORY_ICONS: Record<ExpenseCategory, string> = {
  food: 'food',
  transport: 'car',
  shopping: 'shopping-cart',
  bills: 'receipt',
  entertainment: 'movie',
  health: 'medical-bag',
  education: 'school',
  travel: 'airplane',
  personal: 'wallet',
  other: 'dots-horizontal',
};
