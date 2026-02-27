import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {storage} from '../../db/storage';
import type {AppSettings} from '../../types';

interface AppState {
  onboardingComplete: boolean;
  smsPermissionGranted: boolean;
  biometricEnabled: boolean;
  isLocked: boolean;
  isLoading: boolean;
  cloudSyncEnabled?: boolean;
  firebaseProjectId?: string;
  firebaseApiKey?: string;
  driveBackupEnabled?: boolean;
  googleWebClientId?: string;
}

const initialState: AppState = {
  onboardingComplete: false,
  smsPermissionGranted: false,
  biometricEnabled: false,
  isLocked: false,
  isLoading: true,
  cloudSyncEnabled: false,
  driveBackupEnabled: false,
};

export const loadAppState = createAsyncThunk(
  'app/load',
  async () => {
    const settings = await storage.getSettings();
    const onboardingComplete = await storage.getOnboardingComplete();
    return {
      ...settings,
      onboardingComplete: onboardingComplete || settings.onboardingComplete,
    };
  }
);

export const saveOnboarding = createAsyncThunk(
  'app/saveOnboarding',
  async (complete: boolean) => {
    await storage.setOnboardingComplete(complete);
    const settings = await storage.getSettings();
    await storage.saveSettings({...settings, onboardingComplete: complete});
    return complete;
  }
);

export const saveSettings = createAsyncThunk(
  'app/saveSettings',
  async (settings: Partial<AppSettings>) => {
    const current = await storage.getSettings();
    const next = {...current, ...settings};
    await storage.saveSettings(next);
    return next;
  }
);

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setSmsPermission: (state, {payload}) => {
      state.smsPermissionGranted = payload;
    },
    setLocked: (state, {payload}) => {
      state.isLocked = payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadAppState.fulfilled, (state, {payload}) => {
        state.onboardingComplete = payload.onboardingComplete;
        state.smsPermissionGranted = payload.smsPermissionGranted;
        state.biometricEnabled = payload.biometricEnabled ?? false;
        state.isLocked = payload.biometricEnabled === true;
        state.isLoading = false;
        state.cloudSyncEnabled = payload.cloudSyncEnabled ?? false;
        state.firebaseProjectId = payload.firebaseProjectId ?? '';
        state.firebaseApiKey = payload.firebaseApiKey ?? '';
        state.driveBackupEnabled = payload.driveBackupEnabled ?? false;
        state.googleWebClientId = payload.googleWebClientId ?? '';
      })
      .addCase(loadAppState.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(saveOnboarding.fulfilled, (state, {payload}) => {
        state.onboardingComplete = payload;
      })
      .addCase(saveSettings.fulfilled, (state, {payload}) => {
        state.biometricEnabled = payload.biometricEnabled ?? state.biometricEnabled;
        state.cloudSyncEnabled = payload.cloudSyncEnabled ?? state.cloudSyncEnabled;
        state.firebaseProjectId = payload.firebaseProjectId ?? state.firebaseProjectId;
        state.firebaseApiKey = payload.firebaseApiKey ?? state.firebaseApiKey;
        state.driveBackupEnabled = payload.driveBackupEnabled ?? state.driveBackupEnabled;
        state.googleWebClientId = payload.googleWebClientId ?? state.googleWebClientId;
      });
  },
});

export const {setSmsPermission, setLocked} = appSlice.actions;
export default appSlice.reducer;
