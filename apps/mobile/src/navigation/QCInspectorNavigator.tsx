import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import QCHomeScreen from '../screens/qc/QCHomeScreen';
import CertificationFormScreen from '../screens/qc/CertificationFormScreen';
import CertifiedListScreen from '../screens/qc/CertifiedListScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import { Colors } from '../theme';

const Tab = createBottomTabNavigator();

export default function QCInspectorNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: any = 'home';
          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'Pending') iconName = 'clipboard';
          else if (route.name === 'Certified') iconName = 'checkmark-done';
          else if (route.name === 'Profile') iconName = 'person-circle';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.red,
        tabBarInactiveTintColor: '#9BAD9C',
        headerShown: false,
        tabBarStyle: { paddingBottom: 4, height: 56 },
      })}
    >
      <Tab.Screen name="Home" component={QCHomeScreen} />
      <Tab.Screen name="Pending" component={CertificationFormScreen} />
      <Tab.Screen name="Certified" component={CertifiedListScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
