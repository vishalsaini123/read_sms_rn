import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, Platform, Alert} from 'react-native';
import {Button} from 'react-native-paper';
import {useNavigation} from '@react-navigation/native';
import {useAppDispatch} from '../hooks';
import {setLocked} from '../store/slices/appSlice';

let ReactNativeBiometrics: (new () => {
  isSensorAvailable: () => Promise<{available: boolean}>;
  simplePrompt: (opts: {promptMessage: string}) => Promise<{success: boolean}>;
}) | null = null;

if (Platform.OS === 'android' || Platform.OS === 'ios') {
  try {
    ReactNativeBiometrics = require('react-native-biometrics').default;
  } catch {
    ReactNativeBiometrics = null;
  }
}

export default function LockScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  useEffect(() => {
    if (!ReactNativeBiometrics) return;
    const biometrics = new ReactNativeBiometrics();
    biometrics.isSensorAvailable().then((r) => {
      setBiometricAvailable(r.available);
    });
  }, []);

  const handleUnlock = async () => {
    if (ReactNativeBiometrics && biometricAvailable) {
      try {
        const biometrics = new ReactNativeBiometrics();
        const {success} = await biometrics.simplePrompt({
          promptMessage: 'Unlock Smart Expense',
        });
        if (success) {
          dispatch(setLocked(false));
          navigation.reset({index: 0, routes: [{name: 'Main'}]});
        }
      } catch {
        Alert.alert('Error', 'Biometric authentication failed');
      }
    } else {
      dispatch(setLocked(false));
      navigation.reset({index: 0, routes: [{name: 'Main'}]});
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🔐</Text>
      <Text style={styles.title}>App Locked</Text>
      <Text style={styles.desc}>
        {biometricAvailable
          ? 'Use biometrics to unlock'
          : 'Tap below to unlock'}
      </Text>
      <Button mode="contained" onPress={handleUnlock} style={styles.btn}>
        {biometricAvailable ? 'Unlock with Biometrics' : 'Unlock'}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  icon: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  desc: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 32,
  },
  btn: {
    minWidth: 200,
  },
});
