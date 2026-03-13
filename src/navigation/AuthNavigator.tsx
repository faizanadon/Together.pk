import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { NotificationPermissionScreen } from '../screens/NotificationPermissionScreen';
import { WelcomeScreen }               from '../screens/WelcomeScreen';
import { AuthMethodScreen }            from '../screens/AuthMethodScreen';
import { WhatsAppOTPScreen }           from '../screens/WhatsAppOTPScreen';
import { EmailAuthScreen }             from '../screens/EmailAuthScreen';

const Stack = createNativeStackNavigator();

/**
 * Auth flow order:
 *  1. NotificationPermission  — ask for push permission first
 *  2. Welcome                 — Together.pk hero screen
 *  3. AuthMethod              — pick WhatsApp / Email / Google
 *  4. WhatsAppOTP  or  EmailAuth
 */
export const AuthNavigator = () => (
  <Stack.Navigator
    initialRouteName="NotificationPermission"
    screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
  >
    <Stack.Screen name="NotificationPermission" component={NotificationPermissionScreen} />
    <Stack.Screen name="Welcome"                component={WelcomeScreen} />
    <Stack.Screen name="AuthMethod"             component={AuthMethodScreen} />
    <Stack.Screen name="WhatsAppOTP"            component={WhatsAppOTPScreen} />
    <Stack.Screen name="EmailAuth"              component={EmailAuthScreen} />
  </Stack.Navigator>
);
