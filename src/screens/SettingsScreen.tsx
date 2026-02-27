import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, Platform, Alert} from 'react-native';
import {List, Switch, Button, TextInput} from 'react-native-paper';
import {useNavigation} from '@react-navigation/native';
import {useAppSelector, useAppDispatch} from '../hooks';
import {saveSettings} from '../store/slices/appSlice';
import {exportTransactions} from '../services/backupService';
import {backupToDrive} from '../services/driveBackupService';
import {syncFromFirebase, syncToFirebase} from '../services/cloudSyncService';
import {fetchAndStoreOtps} from '../services/smsReader';

let ReactNativeBiometrics: (new () => {
  isSensorAvailable: () => Promise<{available: boolean}>;
}) | null = null;

if (Platform.OS === 'android' || Platform.OS === 'ios') {
  try {
    ReactNativeBiometrics = require('react-native-biometrics').default;
  } catch {
    ReactNativeBiometrics = null;
  }
}

export default function SettingsScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();
  const {
    biometricEnabled,
    cloudSyncEnabled,
    firebaseProjectId,
    firebaseApiKey,
    driveBackupEnabled,
    googleWebClientId,
  } = useAppSelector((s) => s.app);
  const {transactions} = useAppSelector((s) => s.transactions);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [backingUp, setBackingUp] = useState(false);

  useEffect(() => {
    if (!ReactNativeBiometrics) return;
    const biometrics = new ReactNativeBiometrics();
    biometrics.isSensorAvailable().then((r) => {
      setBiometricAvailable(r.available);
    });
  }, []);

  const handleBiometricToggle = async (value: boolean) => {
    await dispatch(saveSettings({biometricEnabled: value}));
  };

  const handleBackup = async () => {
    await exportTransactions(transactions);
  };

  const handleDriveBackup = async () => {
    setBackingUp(true);
    const ok = await backupToDrive(transactions, googleWebClientId || '');
    setBackingUp(false);
    if (!ok) {
      Alert.alert(
        'Backup failed',
        'Google Drive backup needs a valid Web Client ID in Settings.'
      );
    }
  };

  const handleSyncToCloud = async () => {
    setSyncing(true);
    const ok = await syncToFirebase();
    setSyncing(false);
    if (!ok) {
      Alert.alert(
        'Sync failed',
        'Enter Firebase Project ID and Web API Key, then enable Cloud Sync.'
      );
    }
  };

  const handleSyncFromCloud = async () => {
    setSyncing(true);
    const ok = await syncFromFirebase();
    setSyncing(false);
    if (!ok) {
      Alert.alert(
        'Restore failed',
        'Enter Firebase Project ID and Web API Key, then enable Cloud Sync.'
      );
    }
  };

  const handleFetchOtps = async () => {
    const count = await fetchAndStoreOtps();
    Alert.alert('OTP Scan', `Found ${count} OTP message(s).`);
  };

  return (
    <View style={styles.container}>
      <List.Section>
        <Text style={styles.sectionHeader}>Security</Text>
        {biometricAvailable && (
          <List.Item
            title="Biometric Lock"
            description="Use fingerprint or face to lock the app"
            right={() => (
              <Switch
                value={biometricEnabled}
                onValueChange={handleBiometricToggle}
              />
            )}
          />
        )}
        <List.Item
          title="OTP + Bank Mapping"
          description="Map OTPs to bank accounts"
          onPress={() => navigation.navigate('OtpMapping')}
        />
        <Button mode="outlined" onPress={handleFetchOtps} style={styles.actionBtn}>
          Refresh OTPs
        </Button>
      </List.Section>
      <List.Section>
        <Text style={styles.sectionHeader}>Backup</Text>
        <List.Item
          title="Export Transactions"
          description="Share your data as JSON backup"
          left={(props) => <List.Icon {...props} icon="export-variant" />}
          onPress={handleBackup}
        />
        <List.Item
          title="Backup to Google Drive"
          description="Upload JSON backup to Drive"
          right={() => (
            <Switch
              value={driveBackupEnabled ?? false}
              onValueChange={(v) => dispatch(saveSettings({driveBackupEnabled: v}))}
            />
          )}
        />
        <TextInput
          mode="outlined"
          label="Google Web Client ID"
          value={googleWebClientId || ''}
          onChangeText={(v) => dispatch(saveSettings({googleWebClientId: v}))}
          style={styles.input}
        />
        <Button
          mode="contained"
          onPress={handleDriveBackup}
          loading={backingUp}
          disabled={!driveBackupEnabled}
          style={styles.actionBtn}>
          Backup Now
        </Button>
      </List.Section>
      <List.Section>
        <Text style={styles.sectionHeader}>Cloud Sync (Firebase)</Text>
        <List.Item
          title="Enable Cloud Sync"
          right={() => (
            <Switch
              value={cloudSyncEnabled ?? false}
              onValueChange={(v) => dispatch(saveSettings({cloudSyncEnabled: v}))}
            />
          )}
        />
        <TextInput
          mode="outlined"
          label="Firebase Project ID"
          value={firebaseProjectId || ''}
          onChangeText={(v) => dispatch(saveSettings({firebaseProjectId: v}))}
          style={styles.input}
        />
        <TextInput
          mode="outlined"
          label="Firebase Web API Key"
          value={firebaseApiKey || ''}
          onChangeText={(v) => dispatch(saveSettings({firebaseApiKey: v}))}
          style={styles.input}
        />
        <Button
          mode="contained"
          onPress={handleSyncToCloud}
          loading={syncing}
          disabled={!cloudSyncEnabled}
          style={styles.actionBtn}>
          Sync to Cloud
        </Button>
        <Button
          mode="outlined"
          onPress={handleSyncFromCloud}
          disabled={!cloudSyncEnabled}
          style={styles.actionBtn}>
          Restore from Cloud
        </Button>
      </List.Section>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f8fafc'},
  sectionHeader: {
    fontSize: 14,
    color: '#64748b',
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontWeight: '600',
  },
  input: {marginHorizontal: 16, marginTop: 8, backgroundColor: 'white'},
  actionBtn: {marginHorizontal: 16, marginTop: 8},
});
