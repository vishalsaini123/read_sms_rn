import React, {useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useAppSelector, useAppDispatch} from '../hooks';
import {loadAppState} from '../store/slices/appSlice';
import {loadTransactions} from '../store/slices/transactionSlice';
import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import MainTabs from './MainTabs';
import LockScreen from '../screens/LockScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const dispatch = useAppDispatch();
  const {onboardingComplete, isLoading, isLocked, biometricEnabled} =
    useAppSelector((s) => s.app);

  useEffect(() => {
    dispatch(loadAppState());
  }, [dispatch]);

  useEffect(() => {
    if (onboardingComplete) {
      dispatch(loadTransactions());
    }
  }, [dispatch, onboardingComplete]);

  if (isLoading) {
    return <SplashScreen />;
  }

  if (!onboardingComplete) {
    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{headerShown: false}}>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  if (biometricEnabled && isLocked) {
    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{headerShown: false}}>
          <Stack.Screen name="Lock" component={LockScreen} />
          <Stack.Screen name="Main" component={MainTabs} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="Main" component={MainTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
