import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, Spacing, Radius } from '../../theme';
import { EventCard } from '../../components/EventCard';
import { LoadingSpinner, EmptyState, ErrorState } from '../../components/SharedComponents';
import { supabase, DB } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Event } from '../../types';

export const UpcomingEventsScreen = ({ navigation }: any) => {
  const { profile } = useAuthStore();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    try {
      setError(null);
      const today = new Date().toISOString().split('T')[0];

      const { data, error: eventsError } = await supabase
        .from(DB.EVENTS)
        .select('*')
        .eq('status', 'published')
        .gte('event_date', today)
        .order('event_date', { ascending: true });

      if (eventsError) throw eventsError;

      // Fetch user registrations
      const { data: registrations } = await supabase
        .from(DB.REGISTRATIONS)
        .select('event_id')
        .eq('user_id', profile?.id)
        .eq('registration_status', 'confirmed');

      const registeredEventIds = new Set((registrations || []).map(r => r.event_id));

      // Fetch registration counts
      const { data: counts } = await supabase
        .from(DB.REGISTRATIONS)
        .select('event_id')
        .eq('registration_status', 'confirmed');

      const countMap: Record<string, number> = {};
      (counts || []).forEach(c => {
        countMap[c.event_id] = (countMap[c.event_id] || 0) + 1;
      });

      const mapped: Event[] = (data || []).map(e => ({
        id: e.id,
        title: e.title,
        subtitle: e.subtitle,
        description: e.description,
        speakerName: e.speaker_name,
        eventDate: e.event_date,
        startTime: e.start_time,
        endTime: e.end_time,
        location: e.location,
        onlineLink: e.online_link,
        coverImage: e.cover_image,
        maxSeats: e.max_seats,
        registrationDeadline: e.registration_deadline,
        status: e.status,
        createdBy: e.created_by,
        createdAt: e.created_at,
        updatedAt: e.updated_at,
        registrationCount: countMap[e.id] || 0,
        isRegistered: registeredEventIds.has(e.id),
        seatsRemaining: e.max_seats
          ? Math.max(0, e.max_seats - (countMap[e.id] || 0))
          : null,
      }));

      setEvents(mapped);
    } catch (err: any) {
      setError(err.message || 'Failed to load events');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    fetchEvents();

    // Subscribe to real-time changes
    const subscription = supabase
      .channel('events-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, fetchEvents)
      .subscribe();

    return () => { supabase.removeChannel(subscription); };
  }, [fetchEvents]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchEvents();
  };

  if (loading) return <LoadingSpinner fullScreen text="Loading events..." />;
  if (error) return <ErrorState message={error} onRetry={fetchEvents} />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <LinearGradient
        colors={['#3B0CA8', '#5B21B6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View>
          <Text style={styles.headerGreeting}>
            Hey, {profile?.fullName?.split(' ')[0] || 'there'} 👋
          </Text>
          <Text style={styles.headerTitle}>Upcoming Events</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.eventCountBadge}>
            <Text style={styles.eventCountText}>{events.length}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Content */}
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          events.length === 0 && { flex: 1 },
        ]}
        renderItem={({ item }) => (
          <EventCard
            event={item}
            onPress={() => navigation.navigate('EventDetails', { eventId: item.id })}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        ListEmptyComponent={
          <EmptyState
            emoji="📅"
            title="No upcoming events"
            description="Check back soon — new events are added regularly. Pull down to refresh."
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundAlt,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.xl,
  },
  headerGreeting: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '500',
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: FontSize['2xl'],
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  headerRight: {},
  eventCountBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventCountText: {
    fontSize: FontSize.lg,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  list: {
    padding: Spacing.base,
  },
});
