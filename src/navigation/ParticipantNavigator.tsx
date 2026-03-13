import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Colors, FontSize } from '../theme';

import { UpcomingEventsScreen } from '../screens/participant/UpcomingEventsScreen';
import { EventDetailsScreen } from '../screens/participant/EventDetailsScreen';
import { MyRegistrationsScreen } from '../screens/participant/MyRegistrationsScreen';
import { ProfileScreen } from '../screens/participant/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabIcon = ({
  emoji,
  label,
  focused,
}: { emoji: string; label: string; focused: boolean }) => (
  <View style={styles.tabItem}>
    <Text style={styles.tabEmoji}>{emoji}</Text>
    <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
      {label}
    </Text>
  </View>
);

const ParticipantTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarShowLabel: false,
      tabBarStyle: styles.tabBar,
    }}
  >
    <Tab.Screen
      name="UpcomingEvents"
      component={UpcomingEventsScreen}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon emoji="🏠" label="Events" focused={focused} />
        ),
      }}
    />
    <Tab.Screen
      name="MyRegistrations"
      component={MyRegistrationsScreen}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon emoji="🎟" label="My Events" focused={focused} />
        ),
      }}
    />
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon emoji="👤" label="Profile" focused={focused} />
        ),
      }}
    />
  </Tab.Navigator>
);

export const ParticipantNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Tabs" component={ParticipantTabs} />
    <Stack.Screen
      name="EventDetails"
      component={EventDetailsScreen}
      options={{ animation: 'slide_from_right' }}
    />
  </Stack.Navigator>
);

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.surface,
    borderTopColor: Colors.border,
    borderTopWidth: 1,
    height: 80,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabItem: {
    alignItems: 'center',
    gap: 4,
  },
  tabEmoji: {
    fontSize: 22,
  },
  tabLabel: {
    fontSize: 10,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
});
