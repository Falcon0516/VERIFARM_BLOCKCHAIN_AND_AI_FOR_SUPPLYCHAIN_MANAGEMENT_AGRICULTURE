import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import TransporterHomeScreen from '../screens/transporter/TransporterHomeScreen';
import ScanPickupScreen from '../screens/transporter/ScanPickupScreen';
import ScanDeliveryScreen from '../screens/transporter/ScanDeliveryScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import { Colors } from '../theme';

const Tab = createBottomTabNavigator();

export default function TransporterNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: any = 'home';
          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'Pickup') iconName = 'log-in';
          else if (route.name === 'Deliver') iconName = 'log-out';
          else if (route.name === 'Profile') iconName = 'person-circle';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.blue,
        tabBarInactiveTintColor: '#9BAD9C',
        headerShown: false,
        tabBarStyle: { paddingBottom: 4, height: 56 },
      })}
    >
      <Tab.Screen name="Home" component={TransporterHomeScreen} />
      <Tab.Screen name="Pickup" component={ScanPickupScreen} />
      <Tab.Screen name="Deliver" component={ScanDeliveryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
