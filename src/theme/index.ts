import {MD3LightTheme} from 'react-native-paper';
import {colors} from './colors';

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    primaryContainer: '#dbeafe',
    secondary: colors.secondary,
    tertiary: colors.accent,
    error: colors.error,
    surface: colors.surface,
    background: colors.background,
    outline: colors.border,
  },
};

export {colors};
