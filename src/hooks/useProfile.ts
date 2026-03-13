import { useState } from 'react';
import { Alert } from 'react-native';
import { supabase, DB } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { UserProfile } from '../types';

interface UpdateProfilePayload {
  fullName?: string;
  notificationsEnabled?: boolean;
  pushToken?: string;
}

interface UseProfileResult {
  profile: UserProfile | null;
  updating: boolean;
  updateProfile: (data: UpdateProfilePayload) => Promise<boolean>;
  refreshProfile: () => Promise<void>;
}

export const useProfile = (): UseProfileResult => {
  const { profile, fetchProfile, session } = useAuthStore();
  const [updating, setUpdating] = useState(false);

  const updateProfile = async (data: UpdateProfilePayload): Promise<boolean> => {
    if (!profile?.id) return false;
    setUpdating(true);
    try {
      const payload: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      if (data.fullName !== undefined) payload.full_name = data.fullName;
      if (data.notificationsEnabled !== undefined)
        payload.notifications_enabled = data.notificationsEnabled;
      if (data.pushToken !== undefined) payload.push_token = data.pushToken;

      const { error } = await supabase
        .from(DB.USERS)
        .update(payload)
        .eq('id', profile.id);

      if (error) throw error;
      await fetchProfile(profile.id);
      return true;
    } catch (e: any) {
      Alert.alert('Update Failed', e.message);
      return false;
    } finally {
      setUpdating(false);
    }
  };

  const refreshProfile = async () => {
    if (session?.user?.id) {
      await fetchProfile(session.user.id);
    }
  };

  return { profile, updating, updateProfile, refreshProfile };
};
