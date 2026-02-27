# Smart Expense Tracker via SMS

A cross-platform React Native (TypeScript) app that parses bank SMS messages, tracks expenses, and manages transactions locally.

## Features

### Onboarding & Permissions
- Splash screen
- Onboarding flow with SMS permission request (Android)
- Optional biometric lock (fingerprint/face)

### SMS Parsing
- Reads bank SMS from inbox (Android)
- Parses senders: AXISBK, HDFCBK, ICICIB, SBIIN, YESBNK, KOTAKB, etc.
- Extracts: amount, type (debit/credit), date, bank name, description
- Regex-based amount extraction
- Stores only finance-related SMS

### Dashboard
- Total bank balance
- Monthly expenses
- Last 5 transactions
- Pie chart of category-wise spending

### Manual Add Expense
- Category dropdown (Food, Transport, Shopping, Bills, etc.)
- Amount, date, notes
- Formik + Yup validation

### Transaction History
- List of all transactions (manual + SMS)
- Filter by month, category, bank
- Search
- Edit or delete transactions

### Bonus
- Biometric authentication
- Export/backup transactions as JSON
- Google Drive backup (optional, requires Web Client ID)
- Firebase sync across devices (optional, REST-based)
- OTP scan + bank account mapping (optional)

## Tech Stack

- **Framework**: React Native 0.73
- **Language**: TypeScript
- **SMS**: react-native-get-sms-android
- **UI**: React Native Paper
- **Charts**: react-native-chart-kit + react-native-svg
- **Forms**: Formik + Yup
- **State**: Redux Toolkit
- **Storage**: AsyncStorage
- **Navigation**: React Navigation v6

## Project Structure

```
src/
  components/
  screens/
  navigation/
  hooks/
  store/
  utils/
  services/
    smsParser.ts
    smsReader.ts
  db/
  theme/
  types/
```

## Setup

```bash
yarn install
cd ios && pod install && cd ..
yarn android   # or yarn ios
```

### Android prerequisites
- **JDK 17** (Temurin 17 recommended)
- Android SDK + platform-tools
- Android emulator or physical device with USB debugging

## Permissions

**Android** (in AndroidManifest.xml):
- READ_SMS
- RECEIVE_SMS
- INTERNET
- USE_BIOMETRIC (for biometric lock)

**Note**: iOS does not allow reading SMS due to privacy restrictions. SMS parsing works on Android only.

## SMS Parsing Regex Logic

Parsing lives in `src/services/smsParser.ts` and uses regexes to extract:

**Amount extraction** (examples):
- `/(?:Rs\.?|INR|₹)\s*([\d,]+(?:\.\d{2})?)/gi`
- `/(?:debited|credited|withdrawn|deposited)\s*(?:of)?\s*(?:Rs\.?|INR|₹)?\s*([\d,]+(?:\.\d{2})?)/gi`
- `/(?:amt|amount)\s*[:\s]\s*(?:Rs\.?|INR|₹)?\s*([\d,]+(?:\.\d{2})?)/gi`
- `/([\d,]+(?:\.\d{2})?)\s*(?:rs|inr|rupees?)/gi`

**Date extraction**:
- `dd/mm/yyyy`, `dd-mm-yyyy`
- `dd mon yyyy` (e.g., `12 Jan 2024`)
- `yyyy/mm/dd`

**OTP detection**:
- OTP keywords + `\b(\d{4,8})\b` for the OTP itself

**Account suffix extraction**:
- `a/c`, `acct`, or masked digits:
  - `/ending\s*(\d{3,6})/i`
  - `/(?:xx|x{2,}|[*]{2,})\s*(\d{3,6})/i`

## License

MIT

# read_sms_rn
