import {storage} from '../db/storage';
import type {AppSettings, Transaction, BankBalance, BankAccountMapping} from '../types';

interface FirebaseSession {
  idToken: string;
  localId: string;
}

async function signInAnonymously(apiKey: string): Promise<FirebaseSession | null> {
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({returnSecureToken: true}),
      }
    );
    if (!res.ok) return null;
    const json = await res.json();
    return {idToken: json.idToken, localId: json.localId};
  } catch {
    return null;
  }
}

async function putDoc(
  projectId: string,
  idToken: string,
  path: string,
  data: Record<string, any>
) {
  await fetch(
    `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${path}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        fields: {
          payload: {stringValue: JSON.stringify(data)},
          updatedAt: {timestampValue: new Date().toISOString()},
        },
      }),
    }
  );
}

async function getDoc(projectId: string, idToken: string, path: string) {
  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${path}`,
    {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    }
  );
  if (!res.ok) return null;
  const json = await res.json();
  return json?.fields?.payload?.stringValue ? JSON.parse(json.fields.payload.stringValue) : null;
}

export async function syncToFirebase(): Promise<boolean> {
  const settings = await storage.getSettings();
  if (!settings.cloudSyncEnabled || !settings.firebaseProjectId || !settings.firebaseApiKey) {
    return false;
  }

  const session = await signInAnonymously(settings.firebaseApiKey);
  if (!session) return false;

  const [transactions, banks, mappings] = await Promise.all([
    storage.getTransactions(),
    storage.getBanks(),
    storage.getBankMappings(),
  ]);

  await putDoc(settings.firebaseProjectId, session.idToken, `users/${session.localId}/settings`, settings);
  await putDoc(settings.firebaseProjectId, session.idToken, `users/${session.localId}/transactions`, {
    transactions,
    banks,
  });
  await putDoc(settings.firebaseProjectId, session.idToken, `users/${session.localId}/bankMappings`, mappings);
  return true;
}

export async function syncFromFirebase(): Promise<boolean> {
  const settings = await storage.getSettings();
  if (!settings.cloudSyncEnabled || !settings.firebaseProjectId || !settings.firebaseApiKey) {
    return false;
  }

  const session = await signInAnonymously(settings.firebaseApiKey);
  if (!session) return false;

  const [remoteSettings, remoteTx, remoteMappings] = await Promise.all([
    getDoc(settings.firebaseProjectId, session.idToken, `users/${session.localId}/settings`),
    getDoc(settings.firebaseProjectId, session.idToken, `users/${session.localId}/transactions`),
    getDoc(settings.firebaseProjectId, session.idToken, `users/${session.localId}/bankMappings`),
  ]);

  if (remoteSettings) {
    await storage.saveSettings(remoteSettings as AppSettings);
  }
  if (remoteTx?.transactions && remoteTx?.banks) {
    await storage.saveTransactions(remoteTx.transactions as Transaction[]);
    await storage.saveBanks(remoteTx.banks as BankBalance[]);
  }
  if (remoteMappings) {
    await storage.saveBankMappings(remoteMappings as BankAccountMapping[]);
  }
  return true;
}
