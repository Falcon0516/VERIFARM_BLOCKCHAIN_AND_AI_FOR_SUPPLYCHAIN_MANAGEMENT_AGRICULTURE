import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import RetailerHomeScreen from '../screens/retailer/RetailerHomeScreen';
import IntakeScanScreen from '../screens/retailer/IntakeScanScreen';
import GenerateConsumerQRScreen from '../screens/retailer/GenerateConsumerQRScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import { Colors } from '../theme';

const Tab = createBottomTabNavigator();

export default function RetailerNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: any = 'home';
          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'Intake') iconName = 'download';
          else if (route.name === 'GenerateQR') iconName = 'qr-code';
          else if (route.name === 'Profile') iconName = 'person-circle';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#E91E63',
        tabBarInactiveTintColor: '#9BAD9C',
        headerShown: false,
        tabBarStyle: { paddingBottom: 4, height: 56 },
      })}
    >
      <Tab.Screen name="Home" component={RetailerHomeScreen} />
      <Tab.Screen name="Intake" component={IntakeScanScreen} />
      <Tab.Screen name="GenerateQR" component={GenerateConsumerQRScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
