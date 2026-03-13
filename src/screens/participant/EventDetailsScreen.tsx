import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Linking,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, Spacing, Radius, Shadows } from '../../theme';
import { Button } from '../../components/Button';
import { LoadingSpinner, ErrorState, Tag } from '../../components/SharedComponents';
import { supabase, DB } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Event } from '../../types';
import { format, parseISO, isPast } from 'date-fns';

const { width } = Dimensions.get('window');
const COVER_HEIGHT = 260;

interface InfoRowProps {
  emoji: string;
  label: string;
  value: string;
  onPress?: () => void;
}

const InfoRow: React.FC<InfoRowProps> = ({ emoji, label, value, onPress }) => (
  <TouchableOpacity
    style={styles.infoRow}
    onPress={onPress}
    disabled={!onPress}
    activeOpacity={onPress ? 0.7 : 1}
  >
    <View style={styles.infoIcon}>
      <Text style={styles.infoEmoji}>{emoji}</Text>
    </View>
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, onPress && { color: Colors.primary }]} numberOfLines={2}>
        {value}
      </Text>
    </View>
    {onPress && <Text style={styles.infoArrow}>›</Text>}
  </TouchableOpacity>
);

export const EventDetailsScreen = ({ navigation, route }: any) => {
  const { eventId } = route.params;
  const { profile } = useAuthStore();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchEvent();
  }, [eventId]);

  const fetchEvent = async () => {
    try {
      setError(null);
      const { data, error: evError } = await supabase
        .from(DB.EVENTS)
        .select('*')
        .eq('id', eventId)
        .single();

      if (evError) throw evError;

      const { data: reg } = await supabase
        .from(DB.REGISTRATIONS)
        .select('id')
        .eq('event_id', eventId)
        .eq('user_id', profile?.id)
        .eq('registration_status', 'confirmed')
        .maybeSingle();

      const { count } = await supabase
        .from(DB.REGISTRATIONS)
        .select('*', { count: 'exact', head: true })
        .eq('event_id', eventId)
        .eq('registration_status', 'confirmed');

      setEvent({
        id: data.id,
        title: data.title,
        subtitle: data.subtitle,
        description: data.description,
        speakerName: data.speaker_name,
        eventDate: data.event_date,
        startTime: data.start_time,
        endTime: data.end_time,
        location: data.location,
        onlineLink: data.online_link,
        coverImage: data.cover_image,
        maxSeats: data.max_seats,
        registrationDeadline: data.registration_deadline,
        status: data.status,
        createdBy: data.created_by,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        registrationCount: count || 0,
        isRegistered: !!reg,
        seatsRemaining: data.max_seats
          ? Math.max(0, data.max_seats - (count || 0))
          : null,
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!event || !profile) return;

    Alert.alert(
      'Confirm Registration',
      `Register for "${event.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Register',
          onPress: async () => {
            setRegistering(true);
            try {
              const { error: regError } = await supabase
                .from(DB.REGISTRATIONS)
                .insert({
                  user_id: profile.id,
                  event_id: event.id,
                  registration_status: 'confirmed',
                });

              if (regError) throw regError;

              Alert.alert(
                '🎉 Registered!',
                `You're all set for "${event.title}". See you there!`,
                [{ text: 'Great!', onPress: fetchEvent }]
              );
            } catch (err: any) {
              Alert.alert('Registration Failed', err.message || 'Something went wrong.');
            } finally {
              setRegistering(false);
            }
          },
        },
      ]
    );
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (error || !event) return <ErrorState message={error || 'Event not found'} onRetry={fetchEvent} />;

  const eventDate = parseISO(event.eventDate);
  const isDeadlinePast = event.registrationDeadline
    ? isPast(parseISO(event.registrationDeadline))
    : false;
  const isFull = event.maxSeats !== null && (event.seatsRemaining ?? 1) === 0;
  const isClosed = event.status === 'closed';
  const canRegister = !event.isRegistered && !isClosed && !isDeadlinePast && !isFull;

  const getCtaLabel = () => {
    if (event.isRegistered) return '✓ You\'re Registered';
    if (isClosed) return 'Registration Closed';
    if (isDeadlinePast) return 'Registration Deadline Passed';
    if (isFull) return 'Event is Full';
    return 'Register Now';
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} bounces>
        {/* Cover Image / Header */}
        <View style={styles.coverContainer}>
          {event.coverImage ? (
            <Image
              source={{ uri: event.coverImage }}
              style={styles.coverImage}
              resizeMode="cover"
            />
          ) : (
            <LinearGradient
              colors={['#3B0CA8', '#7C3AED']}
              style={styles.coverPlaceholder}
            >
              <Text style={styles.coverPlaceholderText}>
                {event.title.substring(0, 2).toUpperCase()}
              </Text>
            </LinearGradient>
          )}

          {/* Back button */}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>

          {/* Date badge */}
          <View style={styles.coverDateBadge}>
            <Text style={styles.coverDateMonth}>
              {format(eventDate, 'MMM').toUpperCase()}
            </Text>
            <Text style={styles.coverDateDay}>{format(eventDate, 'dd')}</Text>
          </View>
        </View>

        {/* Content */}
        <View style={styles.contentCard}>
          {/* Status + seats */}
          <View style={styles.badgeRow}>
            <View style={[
              styles.statusBadge,
              isClosed
                ? { backgroundColor: Colors.errorLight }
                : { backgroundColor: Colors.successLight }
            ]}>
              <Text style={[
                styles.statusBadgeText,
                { color: isClosed ? Colors.error : Colors.success }
              ]}>
                {isClosed ? 'Closed' : 'Open for Registration'}
              </Text>
            </View>
            {event.maxSeats && (
              <View style={styles.seatsBadge}>
                <Text style={styles.seatsText}>
                  {isFull ? '🔴 Full' : `${event.seatsRemaining} seats left`}
                </Text>
              </View>
            )}
          </View>

          {/* Title */}
          <Text style={styles.title}>{event.title}</Text>
          {event.subtitle && (
            <Text style={styles.subtitle}>{event.subtitle}</Text>
          )}

          {/* Speaker */}
          <View style={styles.speakerCard}>
            <View style={styles.speakerAvatar}>
              <Text style={styles.speakerInitial}>{event.speakerName.charAt(0)}</Text>
            </View>
            <View>
              <Text style={styles.speakerRole}>Speaker / Trainer</Text>
              <Text style={styles.speakerName}>{event.speakerName}</Text>
            </View>
          </View>

          {/* Info rows */}
          <View style={styles.infoSection}>
            <Text style={styles.sectionTitle}>Event Details</Text>
            <InfoRow
              emoji="📅"
              label="Date"
              value={format(eventDate, 'EEEE, MMMM dd, yyyy')}
            />
            <InfoRow
              emoji="⏰"
              label="Time"
              value={`${event.startTime} – ${event.endTime}`}
            />
            {event.location && (
              <InfoRow
                emoji="📍"
                label="Location"
                value={event.location}
              />
            )}
            {event.onlineLink && (
              <InfoRow
                emoji="🔗"
                label="Online Link"
                value={event.onlineLink}
                onPress={() => Linking.openURL(event.onlineLink!)}
              />
            )}
            {event.maxSeats && (
              <InfoRow
                emoji="🪑"
                label="Total Seats"
                value={`${event.maxSeats} seats`}
              />
            )}
            {event.registrationDeadline && (
              <InfoRow
                emoji="⏳"
                label="Registration Deadline"
                value={format(parseISO(event.registrationDeadline), 'MMMM dd, yyyy')}
              />
            )}
          </View>

          {/* Description */}
          <View style={styles.descSection}>
            <Text style={styles.sectionTitle}>About This Event</Text>
            <Text style={styles.description}>{event.description}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky CTA */}
      <View style={[styles.ctaContainer, Shadows.lg]}>
        <Button
          title={getCtaLabel()}
          onPress={handleRegister}
          disabled={!canRegister}
          loading={registering}
          variant={event.isRegistered ? 'secondary' : 'primary'}
        />
        {event.isRegistered && (
          <Text style={styles.registeredHint}>
            Check "My Events" tab to view all your registrations
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  coverContainer: {
    height: COVER_HEIGHT,
    position: 'relative',
  },
  coverImage: { width: '100%', height: '100%' },
  coverPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverPlaceholderText: {
    fontSize: 72,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.25)',
    letterSpacing: 6,
  },
  backBtn: {
    position: 'absolute',
    top: 48,
    left: Spacing.base,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnText: { fontSize: 20, color: '#fff' },
  coverDateBadge: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    minWidth: 52,
  },
  coverDateMonth: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 1.5,
  },
  coverDateDay: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.textPrimary,
    lineHeight: 26,
  },
  contentCard: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: Radius['2xl'],
    borderTopRightRadius: Radius['2xl'],
    marginTop: -Radius['2xl'],
    padding: Spacing.xl,
    paddingBottom: 120,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
    flexWrap: 'wrap',
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  statusBadgeText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  seatsBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: Colors.backgroundAlt,
  },
  seatsText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  title: {
    fontSize: FontSize['2xl'],
    fontWeight: '800',
    color: Colors.textPrimary,
    lineHeight: 32,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.base,
    lineHeight: 22,
  },
  speakerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundAlt,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  speakerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speakerInitial: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.textInverse,
  },
  speakerRole: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    fontWeight: '500',
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  speakerName: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  infoSection: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    letterSpacing: 0.3,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    gap: Spacing.md,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.backgroundAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoEmoji: { fontSize: 16 },
  infoContent: { flex: 1 },
  infoLabel: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    fontWeight: '500',
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    fontWeight: '600',
    lineHeight: 22,
  },
  infoArrow: {
    fontSize: 22,
    color: Colors.primary,
  },
  descSection: {
    marginBottom: Spacing.xl,
  },
  description: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    lineHeight: 26,
  },
  ctaContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.background,
    padding: Spacing.base,
    paddingBottom: Spacing.xl,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  registeredHint: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
});
