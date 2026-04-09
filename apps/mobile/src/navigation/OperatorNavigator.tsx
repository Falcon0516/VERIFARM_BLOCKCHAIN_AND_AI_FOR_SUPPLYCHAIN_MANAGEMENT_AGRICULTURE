import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import OperatorHomeScreen from '../screens/operator/OperatorHomeScreen';
import ScanCropQRScreen from '../screens/operator/ScanCropQRScreen';
import WeighRecordScreen from '../screens/operator/WeighRecordScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import { Colors } from '../theme';

const Tab = createBottomTabNavigator();

export default function OperatorNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: any = 'home';
          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'Scan') iconName = 'qr-code';
          else if (route.name === 'Weigh') iconName = 'scale';
          else if (route.name === 'Profile') iconName = 'person-circle';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.greenPrimary,
        tabBarInactiveTintColor: '#9BAD9C',
        headerShown: false,
        tabBarStyle: { paddingBottom: 4, height: 56 },
      })}
    >
      <Tab.Screen name="Home" component={OperatorHomeScreen} />
      <Tab.Screen name="Scan" component={ScanCropQRScreen} />
      <Tab.Screen name="Weigh" component={WeighRecordScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
