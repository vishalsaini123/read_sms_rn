import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {Card, IconButton} from 'react-native-paper';
import {formatCurrency, formatShortDate} from '../utils/format';
import {CATEGORY_LABELS} from '../utils/categoryLabels';
import type {Transaction} from '../types';

interface Props {
  item: Transaction;
  onEdit?: (item: Transaction) => void;
  onDelete?: (id: string) => void;
}

export default function TransactionItem({item, onEdit, onDelete}: Props) {
  return (
    <Card style={styles.card}>
      <Card.Content style={styles.row}>
        <View style={styles.left}>
          <Text style={styles.title}>{item.description.slice(0, 40)}</Text>
          <Text style={styles.subtitle}>
            {formatShortDate(item.date)} • {CATEGORY_LABELS[item.category]}
            {item.bankName ? ` • ${item.bankName}` : ''}
          </Text>
        </View>
        <View style={styles.right}>
          <Text
            style={[
              styles.amount,
              item.type === 'debit' ? styles.debit : styles.credit,
            ]}>
            {item.type === 'debit' ? '-' : '+'}{formatCurrency(item.amount)}
          </Text>
          <View style={styles.actions}>
            {onEdit && (
              <IconButton icon="pencil" size={20} onPress={() => onEdit(item)} />
            )}
            {onDelete && (
              <IconButton
                icon="delete"
                size={20}
                onPress={() => onDelete(item.id)}
                iconColor="#ef4444"
              />
            )}
          </View>
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {marginBottom: 8},
  row: {flexDirection: 'row', justifyContent: 'space-between'},
  left: {flex: 1},
  right: {alignItems: 'flex-end'},
  title: {fontSize: 16, fontWeight: '600'},
  subtitle: {fontSize: 12, color: '#64748b', marginTop: 4},
  amount: {fontSize: 16, fontWeight: '600'},
  actions: {flexDirection: 'row'},
  debit: {color: '#ef4444'},
  credit: {color: '#10b981'},
});
