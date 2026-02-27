import React, {useEffect, useMemo, useState} from 'react';
import {ScrollView, View, StyleSheet} from 'react-native';
import {List, TextInput, Button, Text} from 'react-native-paper';
import {storage} from '../db/storage';
import type {BankAccountMapping, OtpMessage, Transaction} from '../types';

export default function OtpMappingScreen() {
  const [mappings, setMappings] = useState<BankAccountMapping[]>([]);
  const [otps, setOtps] = useState<OtpMessage[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const load = async () => {
      const [m, o, t] = await Promise.all([
        storage.getBankMappings(),
        storage.getOtpMessages(),
        storage.getTransactions(),
      ]);
      setMappings(m);
      setOtps(o);
      setTransactions(t);
    };
    load();
  }, []);

  const accountOptions = useMemo(() => {
    const map = new Map<string, {bankName: string; accountSuffix: string}>();
    for (const t of transactions) {
      if (t.bankName && t.accountSuffix) {
        const key = `${t.bankName}_${t.accountSuffix}`;
        map.set(key, {bankName: t.bankName, accountSuffix: t.accountSuffix});
      }
    }
    return Array.from(map.values());
  }, [transactions]);

  const updateLabel = (bankName: string, accountSuffix: string, label: string) => {
    const id = `${bankName}_${accountSuffix}`;
    const next = mappings.filter((m) => m.id !== id);
    if (label.trim()) {
      next.push({
        id,
        bankName,
        accountSuffix,
        label: label.trim(),
        updatedAt: new Date().toISOString(),
      });
    }
    setMappings(next);
  };

  const saveMappings = async () => {
    await storage.saveBankMappings(mappings);
  };

  const getLabel = (bankName: string, accountSuffix: string) => {
    const id = `${bankName}_${accountSuffix}`;
    return mappings.find((m) => m.id === id)?.label ?? '';
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Bank Account Mapping</Text>
      {accountOptions.length === 0 ? (
        <Text style={styles.emptyText}>No bank accounts detected yet.</Text>
      ) : (
        accountOptions.map((opt) => (
          <List.Item
            key={`${opt.bankName}_${opt.accountSuffix}`}
            title={`${opt.bankName} • ****${opt.accountSuffix}`}
            description={() => (
              <TextInput
                mode="outlined"
                label="Label"
                value={getLabel(opt.bankName, opt.accountSuffix)}
                onChangeText={(text) => updateLabel(opt.bankName, opt.accountSuffix, text)}
                style={styles.input}
                dense
              />
            )}
          />
        ))
      )}
      <Button mode="contained" onPress={saveMappings} style={styles.saveBtn}>
        Save Mappings
      </Button>

      <Text style={[styles.sectionTitle, styles.otpTitle]}>Latest OTPs</Text>
      {otps.length === 0 ? (
        <Text style={styles.emptyText}>No OTP messages detected yet.</Text>
      ) : (
        otps.slice(0, 10).map((o) => (
          <List.Item
            key={o.id}
            title={`${o.bankName}${o.accountSuffix ? ` • ****${o.accountSuffix}` : ''}`}
            description={`OTP: ${o.otp}`}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f8fafc'},
  content: {padding: 16, paddingBottom: 40},
  sectionTitle: {fontSize: 16, fontWeight: '700', marginBottom: 8},
  otpTitle: {marginTop: 24},
  input: {marginTop: 8, backgroundColor: 'white'},
  saveBtn: {marginTop: 8},
  emptyText: {color: '#64748b', marginBottom: 12},
});
