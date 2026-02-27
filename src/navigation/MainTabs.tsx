import React from 'react';
import {TouchableOpacity} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
// @ts-ignore
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DashboardScreen from '../screens/DashboardScreen';
import AddExpenseScreen from '../screens/AddExpenseScreen';
import TransactionHistoryScreen from '../screens/TransactionHistoryScreen';
import SettingsScreen from '../screens/SettingsScreen';
import OtpMappingScreen from '../screens/OtpMappingScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function DashboardStack() {
  return (
    <Stack.Navigator screenOptions={{headerShown: true}}>
      <Stack.Screen
        name="DashboardMain"
        component={DashboardScreen}
        options={({navigation}) => ({
          title: 'Dashboard',
          headerRight: () => (
            <TouchableOpacity
              onPress={() => navigation.navigate('Settings')}
              style={{marginRight: 16}}>
              <MaterialCommunityIcons name="cog" size={24} color="#333" />
            </TouchableOpacity>
          ),
        })}
      />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{title: 'Settings'}} />
      <Stack.Screen name="OtpMapping" component={OtpMappingScreen} options={{title: 'OTP & Bank Mapping'}} />
    </Stack.Navigator>
  );
}

function AddExpenseStack() {
  return (
    <Stack.Navigator screenOptions={{headerShown: true}}>
      <Stack.Screen name="AddExpenseMain" component={AddExpenseScreen} options={{title: 'Add Expense'}} />
    </Stack.Navigator>
  );
}

function HistoryStack() {
  return (
    <Stack.Navigator screenOptions={{headerShown: true}}>
      <Stack.Screen name="HistoryMain" component={TransactionHistoryScreen} options={{title: 'Transactions'}} />
    </Stack.Navigator>
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        tabBarIcon: ({color, size}) => {
          const icons: Record<string, string> = {
            Dashboard: 'view-dashboard',
            AddExpense: 'plus-circle',
            History: 'history',
          };
          return (
            <MaterialCommunityIcons
              name={icons[route.name] as any}
              size={size}
              color={color}
            />
          );
        },
        tabBarActiveTintColor: '#2563eb',
        headerShown: false,
      })}>
      <Tab.Screen name="Dashboard" component={DashboardStack} />
      <Tab.Screen name="AddExpense" component={AddExpenseStack} options={{title: 'Add Expense'}} />
      <Tab.Screen name="History" component={HistoryStack} options={{title: 'Transactions'}} />
    </Tab.Navigator>
  );
}
