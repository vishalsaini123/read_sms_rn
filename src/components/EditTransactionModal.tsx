import React from 'react';
import {View, StyleSheet} from 'react-native';
import {Modal, Portal, TextInput, Button} from 'react-native-paper';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {CATEGORY_LABELS} from '../utils/categoryLabels';
import type {Transaction, ExpenseCategory} from '../types';

const schema = Yup.object().shape({
  amount: Yup.number().required().positive(),
  category: Yup.string().required(),
  date: Yup.string().required(),
  description: Yup.string(),
});

interface Props {
  item: Transaction;
  onSave: (updates: Partial<Transaction>) => void;
  onClose: () => void;
}

export default function EditTransactionModal({item, onSave, onClose}: Props) {
  const categories = Object.keys(CATEGORY_LABELS) as ExpenseCategory[];

  return (
    <Portal>
      <Modal visible onDismiss={onClose} contentContainerStyle={styles.modal}>
        <Formik
          initialValues={{
            amount: String(item.amount),
            category: item.category,
            date: item.date,
            description: item.description,
          }}
          validationSchema={schema}
          onSubmit={(vals) => {
            onSave({
              amount: Number(vals.amount),
              category: vals.category as ExpenseCategory,
              date: vals.date,
              description: vals.description,
            });
          }}>
          {({handleChange, handleBlur, handleSubmit, values, setFieldValue}) => (
            <View style={styles.content}>
              <TextInput
                label="Amount"
                mode="outlined"
                keyboardType="numeric"
                value={values.amount}
                onChangeText={handleChange('amount')}
                onBlur={handleBlur('amount')}
                style={styles.input}
              />
              <TextInput
                label="Description"
                mode="outlined"
                value={values.description}
                onChangeText={handleChange('description')}
                onBlur={handleBlur('description')}
                style={styles.input}
              />
              <TextInput
                label="Date"
                mode="outlined"
                value={values.date}
                onChangeText={handleChange('date')}
                onBlur={handleBlur('date')}
                style={styles.input}
              />
              <View style={styles.row}>
                {categories.slice(0, 5).map((c) => (
                  <Button
                    key={c}
                    mode={values.category === c ? 'contained' : 'outlined'}
                    onPress={() => setFieldValue('category', c)}
                    style={styles.catBtn}>
                    {CATEGORY_LABELS[c].slice(0, 8)}
                  </Button>
                ))}
              </View>
              <View style={styles.row}>
                {categories.slice(5).map((c) => (
                  <Button
                    key={c}
                    mode={values.category === c ? 'contained' : 'outlined'}
                    onPress={() => setFieldValue('category', c)}
                    style={styles.catBtn}>
                    {CATEGORY_LABELS[c].slice(0, 8)}
                  </Button>
                ))}
              </View>
              <View style={styles.actions}>
                <Button onPress={onClose} style={styles.btn}>
                  Cancel
                </Button>
                <Button mode="contained" onPress={() => handleSubmit()} style={styles.btn}>
                  Save
                </Button>
              </View>
            </View>
          )}
        </Formik>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  modal: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 12,
    padding: 20,
  },
  content: {},
  input: {marginBottom: 12},
  row: {flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8},
  catBtn: {margin: 4},
  actions: {flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16},
  btn: {marginLeft: 8},
});
