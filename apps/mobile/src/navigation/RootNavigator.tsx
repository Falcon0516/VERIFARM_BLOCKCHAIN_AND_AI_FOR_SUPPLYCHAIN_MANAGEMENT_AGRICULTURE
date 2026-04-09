import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as SecureStore from 'expo-secure-store';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setCredentials, logout } from '../store/authSlice';

import AuthNavigator from './AuthNavigator';
import FarmerNavigator from './FarmerNavigator';
import OperatorNavigator from './OperatorNavigator';
import TraderNavigator from './TraderNavigator';
import TransporterNavigator from './TransporterNavigator';
import ProcessorNavigator from './ProcessorNavigator';
import RetailerNavigator from './RetailerNavigator';
import GovernmentNavigator from './GovernmentNavigator';
import QCInspectorNavigator from './QCInspectorNavigator';
import LoadingOverlay from '../components/common/LoadingOverlay';

const Stack = createStackNavigator();

export default function RootNavigator() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, role } = useAppSelector((state) => state.auth);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const token = await SecureStore.getItemAsync('userToken');
        const userRole = await SecureStore.getItemAsync('userRole');
        
        if (token && userRole) {
          dispatch(setCredentials({ token, role: userRole as any, user: {} }));
        } else {
          dispatch(logout());
        }
      } catch (e) {
        dispatch(logout());
      }
      setIsLoading(false);
    };

    bootstrapAsync();
  }, [dispatch]);

  if (isLoading) {
    return <LoadingOverlay visible={true} />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <>
            {role === 'FARMER' && <Stack.Screen name="FarmerApp" component={FarmerNavigator} />}
            {role === 'OPERATOR' && <Stack.Screen name="OperatorApp" component={OperatorNavigator} />}
            {role === 'TRADER' && <Stack.Screen name="TraderApp" component={TraderNavigator} />}
            {role === 'TRANSPORTER' && <Stack.Screen name="TransporterApp" component={TransporterNavigator} />}
            {role === 'PROCESSOR' && <Stack.Screen name="ProcessorApp" component={ProcessorNavigator} />}
            {role === 'RETAILER' && <Stack.Screen name="RetailerApp" component={RetailerNavigator} />}
            {role === 'QC_INSPECTOR' && <Stack.Screen name="QCApp" component={QCInspectorNavigator} />}
            {role === 'GOVERNMENT' && <Stack.Screen name="GovApp" component={GovernmentNavigator} />}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
