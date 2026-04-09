import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import GovLiveFeedScreen from '../screens/government/GovLiveFeedScreen';
import GovFlagManagementScreen from '../screens/government/GovFlagManagementScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import { Colors } from '../theme';

const Tab = createBottomTabNavigator();

export default function GovernmentNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: any = 'list';
          if (route.name === 'LiveFeed') iconName = 'list';
          else if (route.name === 'Flags') iconName = 'flag';
          else if (route.name === 'Profile') iconName = 'person-circle';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#37474F',
        tabBarInactiveTintColor: '#9BAD9C',
        headerShown: false,
        tabBarStyle: { paddingBottom: 4, height: 56 },
      })}
    >
      <Tab.Screen name="LiveFeed" component={GovLiveFeedScreen} />
      <Tab.Screen name="Flags" component={GovFlagManagementScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
