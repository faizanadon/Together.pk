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
import { Colors, FontSize, Spacing, Radius, Shadows } from '../../theme';
import { LoadingSpinner, EmptyState, ErrorState } from '../../components/SharedComponents';
import { supabase, DB } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Registration } from '../../types';
import { format, parseISO, isPast } from 'date-fns';

const RegistrationCard = ({
  registration,
  onPress,
}: {
  registration: Registration;
  onPress: () => void;
}) => {
  if (!registration.event) return null;
  const event = registration.event;
  const eventDate = parseISO(event.eventDate);
  const isPastEvent = isPast(eventDate);

  return (
    <TouchableOpacity
      style={[styles.card, Shadows.card, isPastEvent && styles.cardPast]}
      onPress={onPress}
      activeOpacity={0.88}
    >
      <View style={styles.cardDateCol}>
        <Text style={styles.cardMonth}>{format(eventDate, 'MMM').toUpperCase()}</Text>
        <Text style={styles.cardDay}>{format(eventDate, 'dd')}</Text>
        <View style={[styles.dot, isPastEvent ? styles.dotPast : styles.dotActive]} />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={2}>{event.title}</Text>
        {event.subtitle && (
          <Text style={styles.cardSubtitle} numberOfLines={1}>{event.subtitle}</Text>
        )}
        <View style={styles.cardMeta}>
          <Text style={styles.cardMetaText}>⏰ {event.startTime}</Text>
          {event.location ? (
            <Text style={styles.cardMetaText}>📍 {event.location}</Text>
          ) : event.onlineLink ? (
            <Text style={styles.cardMetaText}>🔗 Online</Text>
          ) : null}
        </View>
        <View style={[
          styles.statusChip,
          { backgroundColor: isPastEvent ? Colors.backgroundAlt : Colors.successLight }
        ]}>
          <Text style={[
            styles.statusChipText,
            { color: isPastEvent ? Colors.textTertiary : Colors.success }
          ]}>
            {isPastEvent ? 'Past Event' : '✓ Registered'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export const MyRegistrationsScreen = ({ navigation }: any) => {
  const { profile } = useAuthStore();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRegistrations = useCallback(async () => {
    try {
      setError(null);
      const { data, error: regError } = await supabase
        .from(DB.REGISTRATIONS)
        .select(`
          *,
          event:events (*)
        `)
        .eq('user_id', profile?.id)
        .eq('registration_status', 'confirmed')
        .order('created_at', { ascending: false });

      if (regError) throw regError;

      const mapped: Registration[] = (data || []).map(r => ({
        id: r.id,
        userId: r.user_id,
        eventId: r.event_id,
        registrationStatus: r.registration_status,
        createdAt: r.created_at,
        event: r.event ? {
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
        } : undefined,
      }));

      setRegistrations(mapped);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [profile?.id]);

  useEffect(() => { fetchRegistrations(); }, [fetchRegistrations]);

  const upcoming = registrations.filter(r => r.event && !isPast(parseISO(r.event.eventDate)));
  const past = registrations.filter(r => r.event && isPast(parseISO(r.event.eventDate)));

  if (loading) return <LoadingSpinner fullScreen />;
  if (error) return <ErrorState message={error} onRetry={fetchRegistrations} />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Events</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countBadgeText}>{upcoming.length} upcoming</Text>
        </View>
      </View>

      <FlatList
        data={[
          ...(upcoming.length ? [{ type: 'section', label: 'Upcoming' } as any] : []),
          ...upcoming.map(r => ({ type: 'item', data: r })),
          ...(past.length ? [{ type: 'section', label: 'Past Events' } as any] : []),
          ...past.map(r => ({ type: 'item', data: r })),
        ]}
        keyExtractor={(item, idx) =>
          item.type === 'section' ? `section-${idx}` : item.data.id
        }
        contentContainerStyle={[
          styles.list,
          registrations.length === 0 && { flex: 1 },
        ]}
        renderItem={({ item }) => {
          if (item.type === 'section') {
            return (
              <Text style={styles.sectionLabel}>{item.label}</Text>
            );
          }
          return (
            <RegistrationCard
              registration={item.data}
              onPress={() =>
                navigation.navigate('EventDetails', { eventId: item.data.eventId })
              }
            />
          );
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchRegistrations(); }}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            emoji="🎟"
            title="No registrations yet"
            description="Browse upcoming events and register to see them here."
            action={{
              label: 'Browse Events',
              onPress: () => navigation.navigate('UpcomingEvents'),
            }}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundAlt },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.base,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: FontSize['2xl'],
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  countBadge: {
    backgroundColor: Colors.primaryLight + '18',
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  countBadgeText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: '700',
  },
  list: { padding: Spacing.base },
  sectionLabel: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textTertiary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: Spacing.base,
    marginBottom: Spacing.sm,
    paddingHorizontal: 4,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: Spacing.base,
  },
  cardPast: { opacity: 0.75 },
  cardDateCol: {
    alignItems: 'center',
    width: 44,
  },
  cardMonth: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  cardDay: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.textPrimary,
    lineHeight: 28,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 4,
  },
  dotActive: { backgroundColor: Colors.success },
  dotPast: { backgroundColor: Colors.border },
  cardContent: { flex: 1 },
  cardTitle: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 3,
    lineHeight: 22,
  },
  cardSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  cardMeta: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
    flexWrap: 'wrap',
  },
  cardMetaText: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  statusChip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
