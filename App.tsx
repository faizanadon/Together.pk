import 'react-native-url-polyfill/auto';
import React, { useEffect, useRef, useState } from 'react';
import { AppState, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreenNative from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';

import { useAuthStore } from './src/store/authStore';
import { supabase } from './src/lib/supabase';
import { savePushToken, setupNotificationListeners } from './src/lib/notifications';
import { Colors } from './src/theme';

import { SplashScreen }         from './src/screens/SplashScreen';
import { AuthNavigator }        from './src/navigation/AuthNavigator';
import { ParticipantNavigator } from './src/navigation/ParticipantNavigator';
import { AdminNavigator }       from './src/navigation/AdminNavigator';

SplashScreenNative.preventAutoHideAsync();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const RootStack = createNativeStackNavigator();

export default function App() {
  const { session, profile, loading, initialized, initialize } = useAuthStore();
  const [splashComplete, setSplashComplete] = useState(false);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    initialize();
    const timer = setTimeout(async () => {
      await SplashScreenNative.hideAsync();
      setSplashComplete(true);
    }, 2200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (appState.current.match(/inactive|background/) && next === 'active') {
        supabase.auth.startAutoRefresh();
      } else if (next.match(/inactive|background/)) {
        supabase.auth.stopAutoRefresh();
      }
      appState.current = next;
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (session?.user?.id && profile?.id) {
      savePushToken(profile.id).catch(console.warn);
    }
  }, [session?.user?.id, profile?.id]);

  useEffect(() => {
    return setupNotificationListeners(
      (n) => console.log('[Push] received:', n.request.content.title),
      (r) => console.log('[Push] tapped:', r.notification.request.content.title),
    );
  }, []);

  const isReady      = splashComplete && initialized && !loading;
  const isAuth       = !session || !profile;
  const isAdmin      = profile?.role === 'admin';

  if (!splashComplete) {
    return (
      <SafeAreaProvider>
        <SplashScreen />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primaryDark} />
      <NavigationContainer>
        <RootStack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
          {isAuth && (
            <RootStack.Screen name="Auth" component={AuthNavigator} />
          )}
          {!isAuth && isAdmin && (
            <RootStack.Screen name="Admin" component={AdminNavigator} />
          )}
          {!isAuth && !isAdmin && (
            <RootStack.Screen name="Participant" component={ParticipantNavigator} />
          )}
        </RootStack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
