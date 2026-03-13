import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { supabase, DB } from './supabase';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// ─── Request Permission ───────────────────────────────────────────────────────

export async function requestNotificationPermission(): Promise<boolean> {
  if (!Device.isDevice) {
    console.warn('Push notifications only work on physical devices');
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#5B21B6',
    });
  }

  return true;
}

// ─── Get Push Token ───────────────────────────────────────────────────────────

export async function getPushToken(): Promise<string | null> {
  try {
    const granted = await requestNotificationPermission();
    if (!granted) return null;

    const token = await Notifications.getExpoPushTokenAsync({
      projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID,
    });
    return token.data;
  } catch (error) {
    console.error('Failed to get push token:', error);
    return null;
  }
}

// ─── Save Push Token to Supabase ─────────────────────────────────────────────

export async function savePushToken(userId: string): Promise<void> {
  const token = await getPushToken();
  if (!token) return;

  await supabase
    .from(DB.USERS)
    .update({
      push_token: token,
      notifications_enabled: true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);
}

// ─── Local Notification ───────────────────────────────────────────────────────

export async function scheduleLocalNotification(
  title: string,
  body: string,
  data?: Record<string, unknown>
): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: { title, body, data: data ?? {} },
    trigger: null, // immediate
  });
}

// ─── Listen for Notifications ─────────────────────────────────────────────────

export function setupNotificationListeners(
  onNotification?: (notification: Notifications.Notification) => void,
  onResponse?: (response: Notifications.NotificationResponse) => void
) {
  const notificationSub = Notifications.addNotificationReceivedListener(
    (notification) => onNotification?.(notification)
  );
  const responseSub = Notifications.addNotificationResponseReceivedListener(
    (response) => onResponse?.(response)
  );

  return () => {
    notificationSub.remove();
    responseSub.remove();
  };
}
