import {GoogleSignin} from '@react-native-google-signin/google-signin';
import type {Transaction} from '../types';

export async function backupToDrive(
  transactions: Transaction[],
  webClientId: string
): Promise<boolean> {
  if (!webClientId) return false;

  try {
    GoogleSignin.configure({
      scopes: ['https://www.googleapis.com/auth/drive.file'],
      webClientId,
      offlineAccess: false,
    });

    await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});
    await GoogleSignin.signIn();
    const tokens = await GoogleSignin.getTokens();
    const accessToken = tokens.accessToken;

    if (!accessToken) return false;

    const data = JSON.stringify(transactions, null, 2);
    const boundary = '-------314159265358979323846';
    const metadata = {
      name: `expense-backup-${new Date().toISOString().slice(0, 10)}.json`,
      mimeType: 'application/json',
    };

    const body =
      `--${boundary}\r\n` +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) +
      `\r\n--${boundary}\r\n` +
      'Content-Type: application/json\r\n\r\n' +
      data +
      `\r\n--${boundary}--`;

    const res = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body,
      }
    );

    return res.ok;
  } catch {
    return false;
  }
}
