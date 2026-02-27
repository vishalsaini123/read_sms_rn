import {Platform, Share} from 'react-native';
import type {Transaction} from '../types';

export async function exportTransactions(transactions: Transaction[]): Promise<void> {
  const data = JSON.stringify(transactions, null, 2);
  const fileName = `expense-backup-${new Date().toISOString().slice(0, 10)}.json`;

  if (Platform.OS === 'android' || Platform.OS === 'ios') {
    await Share.share({
      message: data,
      title: 'Expense Backup - ' + fileName,
    });
  }
}
