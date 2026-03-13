import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Colors } from '../theme';

import { AdminDashboardScreen } from '../screens/admin/AdminDashboardScreen';
import { EventListScreen } from '../screens/admin/EventListScreen';
import { CreateEventScreen } from '../screens/admin/CreateEventScreen';
import { EditEventScreen } from '../screens/admin/EditEventScreen';
import { EventRegistrationsScreen } from '../screens/admin/EventRegistrationsScreen';
import { SendNotificationScreen } from '../screens/admin/SendNotificationScreen';
import { UserManagementScreen } from '../screens/admin/UserManagementScreen';

const Stack = createNativeStackNavigator();

export const AdminNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: Colors.primary },
      headerTintColor: Colors.textInverse,
      headerTitleStyle: { fontWeight: '700', fontSize: 17 },
      headerBackTitle: '',
      animation: 'slide_from_right',
    }}
  >
    <Stack.Screen
      name="AdminDashboard"
      component={AdminDashboardScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="EventList"
      component={EventListScreen}
      options={{ title: 'Manage Events' }}
    />
    <Stack.Screen
      name="CreateEvent"
      component={CreateEventScreen}
      options={{ title: 'Create Event' }}
    />
    <Stack.Screen
      name="EditEvent"
      component={EditEventScreen}
      options={{ title: 'Edit Event' }}
    />
    <Stack.Screen
      name="EventRegistrations"
      component={EventRegistrationsScreen}
      options={{ title: 'Registrations' }}
    />
    <Stack.Screen
      name="SendNotification"
      component={SendNotificationScreen}
      options={{ title: 'Send Notification' }}
    />
    <Stack.Screen
      name="UserManagement"
      component={UserManagementScreen}
      options={{ title: 'User Management' }}
    />
  </Stack.Navigator>
);
