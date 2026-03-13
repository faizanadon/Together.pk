import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/authStore';
import { LoadingSpinner } from '../components/SharedComponents';

// Screens
import { SplashScreen } from '../screens/SplashScreen';
import { NotificationPermissionScreen } from '../screens/NotificationPermissionScreen';

// Navigators
import { AuthNavigator } from './AuthNavigator';
import { ParticipantNavigator } from './ParticipantNavigator';
import { AdminNavigator } from './AdminNavigator';

const Stack = createNativeStackNavigator();

export const RootNavigator = () => {
  const { session, profile, loading, initialized, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, []);

  if (!initialized || loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        {!session || !profile ? (
          // Not authenticated — show auth flow
          <>
            <Stack.Screen name="Auth" component={AuthNavigator} />
          </>
        ) : profile.role === 'admin' ? (
          // Admin authenticated
          <Stack.Screen name="Admin" component={AdminNavigator} />
        ) : (
          // Participant authenticated
          <Stack.Screen name="Participant" component={ParticipantNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
