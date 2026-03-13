import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Colors, FontSize, Spacing, Radius, Shadows } from '../../theme';
import { Button } from '../../components/Button';
import { LoadingSpinner, EmptyState, ErrorState } from '../../components/SharedComponents';
import { supabase, DB } from '../../lib/supabase';
import { Event, EventStatus } from '../../types';
import { format, parseISO } from 'date-fns';

const STATUS_CONFIG: Record<EventStatus, { bg: string; color: string; label: string }> = {
  published: { bg: Colors.successLight, color: Colors.success,      label: '✅ Published' },
  draft:     { bg: '#F3F4F6',           color: Colors.statusDraft,  label: '📝 Draft'     },
  closed:    { bg: Colors.errorLight,   color: Colors.error,        label: '🔒 Closed'    },
};

const EventAdminCard = ({
  event,
  onEdit,
  onViewRegistrations,
  onChangeStatus,
  onDelete,
}: {
  event: Event;
  onEdit: () => void;
  onViewRegistrations: () => void;
  onChangeStatus: (s: EventStatus) => void;
  onDelete: () => void;
}) => {
  const statusConf = STATUS_CONFIG[event.status];

  return (
    <View style={[styles.card, Shadows.card]}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View style={[styles.statusBadge, { backgroundColor: statusConf.bg }]}>
            <Text style={[styles.statusBadgeText, { color: statusConf.color }]}>
              {statusConf.label}
            </Text>
          </View>
          <Text style={styles.cardDate}>
            {format(parseISO(event.eventDate), 'dd MMM yyyy')}
          </Text>
        </View>
        <Text style={styles.cardRegistrations}>
          🎟 {event.registrationCount || 0}
          {event.maxSeats ? `/${event.maxSeats}` : ''}
        </Text>
      </View>

      {/* Title */}
      <Text style={styles.cardTitle} numberOfLines={2}>{event.title}</Text>
      <Text style={styles.cardSpeaker}>👤 {event.speakerName}</Text>

      {/* Actions */}
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={onEdit}>
          <Text style={styles.actionBtnText}>✏️ Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={onViewRegistrations}>
          <Text style={styles.actionBtnText}>👥 Registrations</Text>
        </TouchableOpacity>
      </View>

      {/* Status change shortcuts */}
      <View style={styles.statusActions}>
        {event.status !== 'published' && (
          <TouchableOpacity
            style={[styles.statusActionBtn, { borderColor: Colors.success }]}
            onPress={() => onChangeStatus('published')}
          >
            <Text style={[styles.statusActionText, { color: Colors.success }]}>Publish</Text>
          </TouchableOpacity>
        )}
        {event.status !== 'draft' && (
          <TouchableOpacity
            style={[styles.statusActionBtn, { borderColor: Colors.textTertiary }]}
            onPress={() => onChangeStatus('draft')}
          >
            <Text style={[styles.statusActionText, { color: Colors.textSecondary }]}>Draft</Text>
          </TouchableOpacity>
        )}
        {event.status !== 'closed' && (
          <TouchableOpacity
            style={[styles.statusActionBtn, { borderColor: Colors.warning }]}
            onPress={() => onChangeStatus('closed')}
          >
            <Text style={[styles.statusActionText, { color: Colors.warning }]}>Close Reg.</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.statusActionBtn, { borderColor: Colors.error }]}
          onPress={onDelete}
        >
          <Text style={[styles.statusActionText, { color: Colors.error }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export const EventListScreen = ({ navigation }: any) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    try {
      setError(null);
      const { data, error: evErr } = await supabase
        .from(DB.EVENTS)
        .select('*')
        .order('created_at', { ascending: false });

      if (evErr) throw evErr;

      // Fetch registration counts
      const { data: counts } = await supabase
        .from(DB.REGISTRATIONS)
        .select('event_id')
        .eq('registration_status', 'confirmed');

      const countMap: Record<string, number> = {};
      (counts || []).forEach(c => { countMap[c.event_id] = (countMap[c.event_id] || 0) + 1; });

      setEvents((data || []).map(e => ({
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
      })));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const handleChangeStatus = async (eventId: string, status: EventStatus) => {
    Alert.alert(
      'Change Status',
      `Set event to "${status}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            await supabase.from(DB.EVENTS).update({ status, updated_at: new Date().toISOString() }).eq('id', eventId);
            fetchEvents();
          },
        },
      ]
    );
  };

  const handleDelete = (eventId: string, title: string) => {
    Alert.alert(
      'Delete Event',
      `Delete "${title}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await supabase.from(DB.EVENTS).delete().eq('id', eventId);
            fetchEvents();
          },
        },
      ]
    );
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (error) return <ErrorState message={error} onRetry={fetchEvents} />;

  return (
    <View style={styles.container}>
      {/* Create button */}
      <View style={styles.topBar}>
        <Text style={styles.countText}>{events.length} events total</Text>
        <Button
          title="+ Create Event"
          onPress={() => navigation.navigate('CreateEvent')}
          size="sm"
          fullWidth={false}
        />
      </View>

      <FlatList
        data={events}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.list, events.length === 0 && { flex: 1 }]}
        renderItem={({ item }) => (
          <EventAdminCard
            event={item}
            onEdit={() => navigation.navigate('EditEvent', { eventId: item.id })}
            onViewRegistrations={() =>
              navigation.navigate('EventRegistrations', {
                eventId: item.id,
                eventTitle: item.title,
              })
            }
            onChangeStatus={(s) => handleChangeStatus(item.id, s)}
            onDelete={() => handleDelete(item.id, item.title)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchEvents(); }} tintColor={Colors.primary} />
        }
        ListEmptyComponent={
          <EmptyState
            emoji="📅"
            title="No events yet"
            description="Create your first event to get started."
            action={{ label: 'Create Event', onPress: () => navigation.navigate('CreateEvent') }}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundAlt },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  countText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  list: { padding: Spacing.base },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardDate: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  cardRegistrations: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
    lineHeight: 22,
  },
  cardSpeaker: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  cardActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 8,
    backgroundColor: Colors.backgroundAlt,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  actionBtnText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  statusActions: {
    flexDirection: 'row',
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  statusActionBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  statusActionText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
