import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// ─── Database helpers ─────────────────────────────────────────────────────────

export const DB = {
  USERS: 'profiles',
  EVENTS: 'events',
  REGISTRATIONS: 'registrations',
  NOTIFICATIONS: 'notifications',
  ADMIN_ASSIGNMENTS: 'admin_assignments',
} as const;
