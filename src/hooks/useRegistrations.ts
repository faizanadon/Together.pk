import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { supabase, DB } from '../lib/supabase';
import { Registration } from '../types';
import { useAuthStore } from '../store/authStore';

interface UseRegistrationsResult {
  registrations: Registration[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refresh: () => void;
  register: (eventId: string) => Promise<boolean>;
  cancel: (registrationId: string) => Promise<boolean>;
  isRegistered: (eventId: string) => boolean;
}

const mapRow = (r: any): Registration => ({
  id: r.id,
  userId: r.user_id,
  eventId: r.event_id,
  registrationStatus: r.registration_status,
  createdAt: r.created_at,
  event: r.event
    ? {
        id: r.event.id,
        title: r.event.title,
        subtitle: r.event.subtitle,
        description: r.event.description,
        speakerName: r.event.speaker_name,
        eventDate: r.event.event_date,
        startTime: r.event.start_time,
        endTime: r.event.end_time,
        location: r.event.location,
        onlineLink: r.event.online_link,
        coverImage: r.event.cover_image,
        maxSeats: r.event.max_seats,
        registrationDeadline: r.event.registration_deadline,
        status: r.event.status,
        createdBy: r.event.created_by,
        createdAt: r.event.created_at,
        updatedAt: r.event.updated_at,
      }
    : undefined,
});

export const useRegistrations = (): UseRegistrationsResult => {
  const { profile } = useAuthStore();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRegistrations = useCallback(async (isRefresh = false) => {
    if (!profile?.id) {
      setLoading(false);
      return;
    }
    try {
      if (isRefresh) setRefreshing(true);
      setError(null);

      const { data, error: err } = await supabase
        .from(DB.REGISTRATIONS)
        .select('*, event:events(*)')
        .eq('user_id', profile.id)
        .eq('registration_status', 'confirmed')
        .order('created_at', { ascending: false });

      if (err) throw err;
      setRegistrations((data || []).map(mapRow));
    } catch (e: any) {
      setError(e.message || 'Failed to load registrations');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    fetchRegistrations();

    const ch = supabase
      .channel('registrations-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'registrations', filter: `user_id=eq.${profile?.id}` },
        () => fetchRegistrations()
      )
      .subscribe();

    return () => { supabase.removeChannel(ch); };
  }, [fetchRegistrations]);

  const register = async (eventId: string): Promise<boolean> => {
    if (!profile?.id) return false;
    try {
      const { error } = await supabase.from(DB.REGISTRATIONS).insert({
        user_id: profile.id,
        event_id: eventId,
        registration_status: 'confirmed',
      });
      if (error) throw error;
      await fetchRegistrations();
      return true;
    } catch (e: any) {
      Alert.alert('Registration Failed', e.message || 'Could not register. Please try again.');
      return false;
    }
  };

  const cancel = async (registrationId: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from(DB.REGISTRATIONS)
        .update({ registration_status: 'cancelled' })
        .eq('id', registrationId);
      if (error) throw error;
      await fetchRegistrations();
      return true;
    } catch (e: any) {
      Alert.alert('Error', e.message);
      return false;
    }
  };

  const isRegistered = (eventId: string): boolean =>
    registrations.some((r) => r.eventId === eventId);

  return {
    registrations,
    loading,
    refreshing,
    error,
    refresh: () => fetchRegistrations(true),
    register,
    cancel,
    isRegistered,
  };
};
