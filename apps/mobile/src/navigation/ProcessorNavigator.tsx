import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import ProcessorHomeScreen from '../screens/processor/ProcessorHomeScreen';
import IntakeScanScreen from '../screens/processor/IntakeScanScreen';
import RecordProcessingScreen from '../screens/processor/RecordProcessingScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import { Colors } from '../theme';

const Tab = createBottomTabNavigator();

export default function ProcessorNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: any = 'home';
          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'Intake') iconName = 'download';
          else if (route.name === 'Process') iconName = 'cog';
          else if (route.name === 'Profile') iconName = 'person-circle';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#7B1FA2',
        tabBarInactiveTintColor: '#9BAD9C',
        headerShown: false,
        tabBarStyle: { paddingBottom: 4, height: 56 },
      })}
    >
      <Tab.Screen name="Home" component={ProcessorHomeScreen} />
      <Tab.Screen name="Intake" component={IntakeScanScreen} />
      <Tab.Screen name="Process" component={RecordProcessingScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
