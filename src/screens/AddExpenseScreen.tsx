import React from 'react';
import {View, Text, StyleSheet, ScrollView} from 'react-native';
import {Button, TextInput, Chip} from 'react-native-paper';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {useAppDispatch} from '../hooks';
import {addTransaction} from '../store/slices/transactionSlice';
import {CATEGORY_LABELS} from '../utils/categoryLabels';
import type {ExpenseCategory} from '../types';

const schema = Yup.object().shape({
  amount: Yup.number().required('Amount is required').positive('Must be positive'),
  category: Yup.string().required('Select a category'),
  date: Yup.string().required('Date is required'),
  notes: Yup.string(),
});

const CATEGORIES = Object.keys(CATEGORY_LABELS) as ExpenseCategory[];

export default function AddExpenseScreen() {
  const dispatch = useAppDispatch();
  const today = new Date().toISOString().split('T')[0];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Formik
        initialValues={{
          amount: '',
          category: '' as ExpenseCategory | '',
          date: today,
          notes: '',
        }}
        validationSchema={schema}
        onSubmit={async (vals, {resetForm}) => {
          await dispatch(
            addTransaction({
              amount: Number(vals.amount),
              type: 'debit',
              date: vals.date,
              category: vals.category as ExpenseCategory,
              description: vals.notes || CATEGORY_LABELS[vals.category as ExpenseCategory],
              bankName: undefined,
              source: 'manual',
            })
          );
          resetForm();
        }}>
        {({handleChange, handleBlur, handleSubmit, values, errors, touched, setFieldValue, isSubmitting}) => (
          <>
            <TextInput
              label="Amount"
              mode="outlined"
              keyboardType="numeric"
              value={values.amount}
              onChangeText={handleChange('amount')}
              onBlur={handleBlur('amount')}
              error={touched.amount && !!errors.amount}
              style={styles.input}
            />
            {touched.amount && errors.amount && (
              <Text style={styles.errorText}>{errors.amount}</Text>
            )}

            <Text style={styles.label}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
              {CATEGORIES.map((c) => (
                <Chip
                  key={c}
                  selected={values.category === c}
                  onPress={() => setFieldValue('category', c)}
                  style={styles.chip}>
                  {CATEGORY_LABELS[c].slice(0, 12)}
                </Chip>
              ))}
            </ScrollView>
            {touched.category && errors.category && (
              <Text style={styles.errorText}>{errors.category}</Text>
            )}

            <TextInput
              label="Date (YYYY-MM-DD)"
              mode="outlined"
              value={values.date}
              onChangeText={handleChange('date')}
              onBlur={handleBlur('date')}
              error={touched.date && !!errors.date}
              style={styles.input}
            />

            <TextInput
              label="Notes"
              mode="outlined"
              value={values.notes}
              onChangeText={handleChange('notes')}
              onBlur={handleBlur('notes')}
              multiline
              numberOfLines={3}
              style={styles.input}
            />

            <Button
              mode="contained"
              onPress={() => handleSubmit()}
              loading={isSubmitting}
              disabled={isSubmitting}
              style={styles.submit}>
              Add Expense
            </Button>
          </>
        )}
      </Formik>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f8fafc'},
  content: {padding: 16},
  input: {marginBottom: 12, backgroundColor: '#fff'},
  label: {fontSize: 12, color: '#64748b', marginBottom: 8},
  chipRow: {marginBottom: 12, maxHeight: 50},
  chip: {margin: 4},
  errorText: {color: '#ef4444', fontSize: 12, marginBottom: 8},
  submit: {marginTop: 16},
});
