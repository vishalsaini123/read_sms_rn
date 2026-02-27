import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import {Button} from 'react-native-paper';
import {useAppDispatch} from '../hooks';
import {saveOnboarding} from '../store/slices/appSlice';
import {saveSettings, setSmsPermission} from '../store/slices/appSlice';
import {addParsedSmsTransactions} from '../store/slices/transactionSlice';
import {requestSmsPermission, fetchAndStoreNewTransactions} from '../services/smsReader';

export default function OnboardingScreen() {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: 'Welcome to Smart Expense',
      desc: 'Track your expenses automatically from bank SMS messages.',
      icon: '💰',
    },
    {
      title: Platform.OS === 'android' ? 'SMS Permission' : 'Get Started',
      desc:
        Platform.OS === 'android'
          ? 'We need SMS access to read bank transaction messages. We only store finance-related messages.'
          : 'Add expenses manually. SMS parsing is available on Android.',
      icon: Platform.OS === 'android' ? '📱' : '✅',
    },
    {
      title: "You're All Set!",
      desc: 'Your transactions will be synced. You can also add expenses manually.',
      icon: '✅',
    },
  ];

  const handleRequestSMS = async () => {
    setLoading(true);
    try {
      const granted = await requestSmsPermission();
      dispatch(setSmsPermission(granted));
      await dispatch(saveSettings({smsPermissionGranted: granted}));

      if (granted && Platform.OS === 'android') {
        const {transactions} = await fetchAndStoreNewTransactions();
        if (transactions.length > 0) {
          await dispatch(addParsedSmsTransactions(transactions));
        }
      }
      setStep(2);
    } catch (e) {
      Alert.alert('Error', 'Could not request SMS permission');
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = async () => {
    setLoading(true);
    await dispatch(saveOnboarding(true));
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.icon}>{steps[step].icon}</Text>
        <Text style={styles.title}>{steps[step].title}</Text>
        <Text style={styles.desc}>{steps[step].desc}</Text>

        {step === 0 && (
          <Button
            mode="contained"
            onPress={() => setStep(1)}
            style={styles.btn}>
            Continue
          </Button>
        )}
        {step === 1 && (
          <Button
            mode="contained"
            onPress={
              Platform.OS === 'android' ? handleRequestSMS : handleFinish
            }
            loading={loading}
            disabled={loading}
            style={styles.btn}>
            {Platform.OS === 'android' ? 'Grant SMS Access' : 'Get Started'}
          </Button>
        )}
        {step === 2 && (
          <Button
            mode="contained"
            onPress={handleFinish}
            loading={loading}
            disabled={loading}
            style={styles.btn}>
            Get Started
          </Button>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scroll: {
    flexGrow: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  icon: {
    fontSize: 80,
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 12,
  },
  desc: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  btn: {
    marginTop: 16,
    minWidth: 200,
  },
});
