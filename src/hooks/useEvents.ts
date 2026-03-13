import { useState, useEffect, useCallback } from 'react';
import { supabase, DB } from '../lib/supabase';
import { Event, EventStatus } from '../types';
import { useAuthStore } from '../store/authStore';

interface UseEventsOptions {
  status?: EventStatus | EventStatus[];
  upcomingOnly?: boolean;
  adminMode?: boolean;       // skip RLS-based filtering for admins
}

interface UseEventsResult {
  events: Event[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refresh: () => void;
}

const toEvent = (
  row: any,
  registeredIds: Set<string>,
  countMap: Record<string, number>
): Event => ({
  id: row.id,
  title: row.title,
  subtitle: row.subtitle,
  description: row.description,
  speakerName: row.speaker_name,
  eventDate: row.event_date,
  startTime: row.start_time,
  endTime: row.end_time,
  location: row.location,
  onlineLink: row.online_link,
  coverImage: row.cover_image,
  maxSeats: row.max_seats,
  registrationDeadline: row.registration_deadline,
  status: row.status,
  createdBy: row.created_by,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  registrationCount: countMap[row.id] || 0,
  isRegistered: registeredIds.has(row.id),
  seatsRemaining:
    row.max_seats != null
      ? Math.max(0, row.max_seats - (countMap[row.id] || 0))
      : null,
});

export const useEvents = (opts: UseEventsOptions = {}): UseEventsResult => {
  const { profile } = useAuthStore();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      setError(null);

      let query = supabase.from(DB.EVENTS).select('*');

      // Status filter
      if (opts.status) {
        if (Array.isArray(opts.status)) {
          query = query.in('status', opts.status);
        } else {
          query = query.eq('status', opts.status);
        }
      }

      // Upcoming only
      if (opts.upcomingOnly) {
        const today = new Date().toISOString().split('T')[0];
        query = query.gte('event_date', today);
      }

      query = query.order('event_date', { ascending: true });

      const { data, error: evErr } = await query;
      if (evErr) throw evErr;

      // Registration counts (all confirmed)
      const { data: counts } = await supabase
        .from(DB.REGISTRATIONS)
        .select('event_id')
        .eq('registration_status', 'confirmed');

      const countMap: Record<string, number> = {};
      (counts || []).forEach((c: any) => {
        countMap[c.event_id] = (countMap[c.event_id] || 0) + 1;
      });

      // Current user's registrations
      let registeredIds = new Set<string>();
      if (profile?.id) {
        const { data: userRegs } = await supabase
          .from(DB.REGISTRATIONS)
          .select('event_id')
          .eq('user_id', profile.id)
          .eq('registration_status', 'confirmed');
        registeredIds = new Set((userRegs || []).map((r: any) => r.event_id));
      }

      setEvents((data || []).map((row: any) => toEvent(row, registeredIds, countMap)));
    } catch (err: any) {
      setError(err.message || 'Failed to load events');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [profile?.id, JSON.stringify(opts)]);

  useEffect(() => {
    fetchEvents();

    // Real-time subscription
    const channel = supabase
      .channel('events-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'events' },
        () => fetchEvents()
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchEvents]);

  const refresh = () => fetchEvents(true);

  return { events, loading, refreshing, error, refresh };
};
