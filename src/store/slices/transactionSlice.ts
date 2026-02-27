import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {storage} from '../../db/storage';
import type {Transaction, BankBalance, ExpenseCategory} from '../../types';
import type {ParsedSMS} from '../../types';

interface TransactionState {
  transactions: Transaction[];
  banks: BankBalance[];
  isLoading: boolean;
  lastSync: string | null;
}

const initialState: TransactionState = {
  transactions: [],
  banks: [],
  isLoading: false,
  lastSync: null,
};

export const loadTransactions = createAsyncThunk(
  'transactions/load',
  async () => {
    const [transactions, banks] = await Promise.all([
      storage.getTransactions(),
      storage.getBanks(),
    ]);
    return {transactions, banks};
  }
);

export const addTransaction = createAsyncThunk(
  'transactions/add',
  async (tx: Omit<Transaction, 'id' | 'createdAt'>) => {
    const all = await storage.getTransactions();
    const newTx: Transaction = {
      ...tx,
      id: `manual_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      createdAt: new Date().toISOString(),
    };
    all.unshift(newTx);
    await storage.saveTransactions(all);
    return newTx;
  }
);

export const updateTransaction = createAsyncThunk(
  'transactions/update',
  async ({id, updates}: {id: string; updates: Partial<Transaction>}) => {
    const all = await storage.getTransactions();
    const idx = all.findIndex((t) => t.id === id);
    if (idx < 0) throw new Error('Transaction not found');
    all[idx] = {...all[idx], ...updates};
    await storage.saveTransactions(all);
    return all[idx];
  }
);

export const deleteTransaction = createAsyncThunk(
  'transactions/delete',
  async (id: string) => {
    const all = await storage.getTransactions();
    const filtered = all.filter((t) => t.id !== id);
    await storage.saveTransactions(filtered);
    return id;
  }
);

export const addParsedSmsTransactions = createAsyncThunk(
  'transactions/addParsed',
  async (parsed: ParsedSMS[]) => {
    const all = await storage.getTransactions();
    const processedIds = await storage.getProcessedSmsIds();

    const newTx: Transaction[] = [];
    for (const p of parsed) {
      if (processedIds.includes(p.smsId)) continue;
      await storage.addProcessedSmsId(p.smsId);
      newTx.push({
        id: `sms_${p.smsId}`,
        amount: p.amount,
        type: p.type,
        date: p.date,
        bankName: p.bankName,
        accountSuffix: p.accountSuffix,
        description: p.description,
        category: mapDescriptionToCategory(p.description),
        source: 'sms',
        smsId: p.smsId,
        createdAt: new Date().toISOString(),
      });
    }

    const updated = [...newTx, ...all];
    await storage.saveTransactions(updated);

    const banks = await computeBanks(updated);
    await storage.saveBanks(banks);

    return {transactions: updated, banks};
  }
);

function mapDescriptionToCategory(desc: string): ExpenseCategory {
  const lower = desc.toLowerCase();
  if (/food|restaurant|cafe|swiggy|zomato|mcd|dominos/.test(lower)) return 'food';
  if (/uber|ola|petrol|fuel|metro|transport/.test(lower)) return 'transport';
  if (/amazon|flipkart|shopping|mall/.test(lower)) return 'shopping';
  if (/electricity|water|bill|recharge|jio|airtel/.test(lower)) return 'bills';
  if (/movie|netflix|prime|entertainment|game/.test(lower)) return 'entertainment';
  if (/hospital|medicine|pharmacy|doctor/.test(lower)) return 'health';
  if (/school|course|education|udemy/.test(lower)) return 'education';
  if (/travel|flight|hotel|booking/.test(lower)) return 'travel';
  return 'other';
}

async function computeBanks(txs: Transaction[]): Promise<BankBalance[]> {
  const byBank = new Map<string, number>();
  const sorted = [...txs].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  for (const t of sorted) {
    const bank = t.bankName || 'Unknown';
    if (!byBank.has(bank)) {
      byBank.set(bank, 0);
    }
    const curr = byBank.get(bank)!;
    if (t.type === 'credit') {
      byBank.set(bank, curr + t.amount);
    } else {
      byBank.set(bank, curr - t.amount);
    }
  }

  return Array.from(byBank.entries()).map(([bankName, balance]) => ({
    bankName,
    balance,
    lastUpdated: new Date().toISOString(),
  }));
}

const transactionSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    setTransactions: (state, {payload}: PayloadAction<Transaction[]>) => {
      state.transactions = payload;
    },
    setBanks: (state, {payload}: PayloadAction<BankBalance[]>) => {
      state.banks = payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadTransactions.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadTransactions.fulfilled, (state, {payload}) => {
        state.transactions = payload.transactions;
        state.banks = payload.banks;
        state.isLoading = false;
      })
      .addCase(loadTransactions.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(addTransaction.fulfilled, (state, {payload}) => {
        state.transactions.unshift(payload);
      })
      .addCase(updateTransaction.fulfilled, (state, {payload}) => {
        const idx = state.transactions.findIndex((t) => t.id === payload.id);
        if (idx >= 0) state.transactions[idx] = payload;
      })
      .addCase(deleteTransaction.fulfilled, (state, {payload}) => {
        state.transactions = state.transactions.filter((t) => t.id !== payload);
      })
      .addCase(addParsedSmsTransactions.fulfilled, (state, {payload}) => {
        state.transactions = payload.transactions;
        state.banks = payload.banks;
        state.lastSync = new Date().toISOString();
      });
  },
});

export const {setTransactions, setBanks} = transactionSlice.actions;
export default transactionSlice.reducer;
