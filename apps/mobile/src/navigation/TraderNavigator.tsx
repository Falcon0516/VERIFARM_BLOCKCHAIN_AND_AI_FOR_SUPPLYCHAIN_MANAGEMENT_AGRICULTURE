import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import TraderHomeScreen from '../screens/trader/TraderHomeScreen';
import ScanBatchScreen from '../screens/trader/ScanBatchScreen';
import TransactionHistoryScreen from '../screens/trader/TransactionHistoryScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import { Colors } from '../theme';

const Tab = createBottomTabNavigator();

export default function TraderNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: any = 'home';
          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'Scan') iconName = 'qr-code';
          else if (route.name === 'History') iconName = 'list';
          else if (route.name === 'Profile') iconName = 'person-circle';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#E65100',
        tabBarInactiveTintColor: '#9BAD9C',
        headerShown: false,
        tabBarStyle: { paddingBottom: 4, height: 56 },
      })}
    >
      <Tab.Screen name="Home" component={TraderHomeScreen} />
      <Tab.Screen name="Scan" component={ScanBatchScreen} />
      <Tab.Screen name="History" component={TransactionHistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
