import React, {useEffect, useMemo} from 'react';
import {View, Text, StyleSheet, ScrollView, RefreshControl} from 'react-native';
import {Card, Button, ActivityIndicator} from 'react-native-paper';
import {useAppSelector, useAppDispatch} from '../hooks';
import {loadTransactions} from '../store/slices/transactionSlice';
import {fetchAndStoreNewTransactions, requestSmsPermission} from '../services/smsReader';
import {addParsedSmsTransactions} from '../store/slices/transactionSlice';
import {formatCurrency, formatShortDate} from '../utils/format';
import {PieChart} from 'react-native-chart-kit';
import {Dimensions} from 'react-native';

const CHART_COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

export default function DashboardScreen() {
  const dispatch = useAppDispatch();
  const {transactions, banks, isLoading} = useAppSelector((s) => s.transactions);
  const [refreshing, setRefreshing] = React.useState(false);

  const totalBalance = useMemo(() => {
    return banks.reduce((sum, b) => sum + b.balance, 0);
  }, [banks]);

  const monthlyExpenses = useMemo(() => {
    const now = new Date();
    const thisMonth = transactions.filter((t) => {
      const d = new Date(t.date);
      return t.type === 'debit' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    return thisMonth.reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const last5 = useMemo(() => transactions.slice(0, 5), [transactions]);

  const categoryData = useMemo(() => {
    const byCat: Record<string, number> = {};
    const now = new Date();
    transactions
      .filter((t) => {
        const d = new Date(t.date);
        return t.type === 'debit' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .forEach((t) => {
        byCat[t.category] = (byCat[t.category] || 0) + t.amount;
      });
    return Object.entries(byCat).map(([name, amount], i) => ({
      name: name.slice(0, 8),
      amount,
      color: CHART_COLORS[i % CHART_COLORS.length],
      legendFontColor: '#64748b',
    }));
  }, [transactions]);

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(loadTransactions());
    const granted = await requestSmsPermission();
    if (granted) {
      const {transactions: newTx} = await fetchAndStoreNewTransactions();
      if (newTx.length > 0) {
        await dispatch(addParsedSmsTransactions(newTx));
      }
    }
    setRefreshing(false);
  };

  const chartConfig = {
    color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
  };

  const screenWidth = Dimensions.get('window').width - 48;

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563eb']} />
      }>
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.label}>Total Balance</Text>
          <Text style={styles.balance}>{formatCurrency(totalBalance)}</Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.label}>This Month's Expenses</Text>
          <Text style={[styles.balance, styles.expense]}>{formatCurrency(monthlyExpenses)}</Text>
        </Card.Content>
      </Card>

      <Text style={styles.sectionTitle}>Category-wise Spending</Text>
      {categoryData.length > 0 ? (
        <Card style={styles.chartCard}>
          <PieChart
            data={categoryData}
            width={screenWidth}
            height={180}
            chartConfig={chartConfig}
            accessor="amount"
            backgroundColor="transparent"
            paddingLeft="0"
          />
        </Card>
      ) : (
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.empty}>No spending data this month</Text>
          </Card.Content>
        </Card>
      )}

      <Text style={styles.sectionTitle}>Last 5 Transactions</Text>
      {last5.length === 0 ? (
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.empty}>No transactions yet</Text>
          </Card.Content>
        </Card>
      ) : (
        last5.map((t) => (
          <Card key={t.id} style={styles.txCard}>
            <Card.Content style={styles.txRow}>
              <View style={styles.txLeft}>
                <Text style={styles.txDesc}>{t.description.slice(0, 30)}</Text>
                <Text style={styles.txDate}>{formatShortDate(t.date)}</Text>
              </View>
              <Text style={[styles.txAmount, t.type === 'debit' ? styles.debit : styles.credit]}>
                {t.type === 'debit' ? '-' : '+'}{formatCurrency(t.amount)}
              </Text>
            </Card.Content>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f8fafc'},
  content: {padding: 16, paddingBottom: 32},
  centered: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  card: {marginBottom: 12},
  chartCard: {marginBottom: 12, alignItems: 'center'},
  label: {fontSize: 14, color: '#64748b'},
  balance: {fontSize: 28, fontWeight: '700', color: '#0f172a'},
  expense: {color: '#ef4444'},
  sectionTitle: {fontSize: 18, fontWeight: '600', marginTop: 16, marginBottom: 8},
  empty: {color: '#64748b', textAlign: 'center'},
  txCard: {marginBottom: 8},
  txRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  txLeft: {flex: 1},
  txDesc: {fontSize: 16, fontWeight: '500'},
  txDate: {fontSize: 12, color: '#64748b', marginTop: 2},
  txAmount: {fontSize: 16, fontWeight: '600'},
  debit: {color: '#ef4444'},
  credit: {color: '#10b981'},
});
