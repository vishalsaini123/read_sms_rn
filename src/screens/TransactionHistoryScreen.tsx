import React, {useMemo, useState} from 'react';
import {View, Text, StyleSheet, ScrollView, Alert} from 'react-native';
import {Searchbar, Chip} from 'react-native-paper';
import {useAppSelector, useAppDispatch} from '../hooks';
import {deleteTransaction, updateTransaction} from '../store/slices/transactionSlice';
import TransactionItem from '../components/TransactionItem';
import {CATEGORY_LABELS} from '../utils/categoryLabels';
import type {Transaction, ExpenseCategory} from '../types';
import EditTransactionModal from '../components/EditTransactionModal';

export default function TransactionHistoryScreen() {
  const dispatch = useAppDispatch();
  const {transactions} = useAppSelector((s) => s.transactions);
  const [search, setSearch] = useState('');
  const [filterMonth, setFilterMonth] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<ExpenseCategory | null>(null);
  const [filterBank, setFilterBank] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<Transaction | null>(null);

  const banks = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => t.bankName && set.add(t.bankName));
    return Array.from(set).sort();
  }, [transactions]);

  const months = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => {
      const d = new Date(t.date);
      set.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    });
    return Array.from(set).sort().reverse().slice(0, 12);
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (search) {
        const q = search.toLowerCase();
        if (
          !t.description.toLowerCase().includes(q) &&
          !(t.bankName?.toLowerCase().includes(q)) &&
          !t.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      if (filterMonth) {
        const d = new Date(t.date);
        const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (m !== filterMonth) return false;
      }
      if (filterCategory && t.category !== filterCategory) return false;
      if (filterBank && t.bankName !== filterBank) return false;
      return true;
    });
  }, [transactions, search, filterMonth, filterCategory, filterBank]);

  const handleDelete = (id: string) => {
    Alert.alert('Delete', 'Are you sure?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Delete', style: 'destructive', onPress: () => dispatch(deleteTransaction(id))},
    ]);
  };

  const handleSaveEdit = async (updates: Partial<Transaction>) => {
    if (!editingItem) return;
    await dispatch(updateTransaction({id: editingItem.id, updates}));
    setEditingItem(null);
  };

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Search..."
        onChangeText={setSearch}
        value={search}
        style={styles.search}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        <Chip
          selected={!filterMonth}
          onPress={() => setFilterMonth(null)}
          style={styles.chip}>
          All
        </Chip>
        {months.map((m) => (
          <Chip
            key={m}
            selected={filterMonth === m}
            onPress={() => setFilterMonth(m)}
            style={styles.chip}>
            {m}
          </Chip>
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        <Chip
          selected={!filterCategory}
          onPress={() => setFilterCategory(null)}
          style={styles.chip}>
          All Cat
        </Chip>
        {(Object.keys(CATEGORY_LABELS) as ExpenseCategory[]).map((c) => (
          <Chip
            key={c}
            selected={filterCategory === c}
            onPress={() => setFilterCategory(c)}
            style={styles.chip}>
            {CATEGORY_LABELS[c].slice(0, 10)}
          </Chip>
        ))}
      </ScrollView>

      {banks.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
          <Chip
            selected={!filterBank}
            onPress={() => setFilterBank(null)}
            style={styles.chip}>
            All Banks
          </Chip>
          {banks.map((b) => (
            <Chip
              key={b}
              selected={filterBank === b}
              onPress={() => setFilterBank(b)}
              style={styles.chip}>
              {b}
            </Chip>
          ))}
        </ScrollView>
      )}

      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {filtered.length === 0 ? (
          <Text style={styles.empty}>No transactions found</Text>
        ) : (
          filtered.map((t) => (
            <TransactionItem
              key={t.id}
              item={t}
              onEdit={(item) => setEditingItem(item)}
              onDelete={handleDelete}
            />
          ))
        )}
      </ScrollView>

      {editingItem && (
        <EditTransactionModal
          item={editingItem}
          onSave={handleSaveEdit}
          onClose={() => setEditingItem(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f8fafc'},
  search: {margin: 12, marginBottom: 4},
  chips: {maxHeight: 44, marginBottom: 8},
  chip: {marginHorizontal: 4},
  list: {flex: 1},
  listContent: {padding: 12, paddingBottom: 80},
  empty: {textAlign: 'center', color: '#64748b', marginTop: 40},
});
