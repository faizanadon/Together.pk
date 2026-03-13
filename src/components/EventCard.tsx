import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, Radius, Spacing, Shadows } from '../theme';
import { Event } from '../types';
import { format, parseISO } from 'date-fns';

interface EventCardProps {
  event: Event;
  onPress: () => void;
  showStatus?: boolean;
}

const StatusBadge = ({ status }: { status: Event['status'] }) => {
  const config = {
    published: { bg: Colors.successLight, color: Colors.success, label: 'Open' },
    closed:    { bg: Colors.errorLight,   color: Colors.error,   label: 'Closed' },
    draft:     { bg: '#F3F4F6',           color: Colors.statusDraft, label: 'Draft' },
  };
  const { bg, color, label } = config[status];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <View style={[styles.badgeDot, { backgroundColor: color }]} />
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
};

export const EventCard: React.FC<EventCardProps> = ({ event, onPress, showStatus = false }) => {
  const eventDate = parseISO(event.eventDate);
  const isRegistered = event.isRegistered;

  const seatsLabel = () => {
    if (!event.maxSeats) return null;
    const remaining = event.seatsRemaining ?? event.maxSeats;
    if (remaining === 0) return '🔴 Sold out';
    if (remaining <= 5) return `⚡ ${remaining} seats left`;
    return `${remaining} seats available`;
  };

  return (
    <TouchableOpacity
      style={[styles.card, Shadows.card]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      {/* Cover Image */}
      <View style={styles.imageContainer}>
        {event.coverImage ? (
          <Image source={{ uri: event.coverImage }} style={styles.image} resizeMode="cover" />
        ) : (
          <LinearGradient
            colors={['#3B0CA8', '#5B21B6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.imagePlaceholder}
          >
            <Text style={styles.imagePlaceholderText}>
              {event.title.substring(0, 2).toUpperCase()}
            </Text>
          </LinearGradient>
        )}

        {/* Date badge overlay */}
        <View style={styles.dateBadge}>
          <Text style={styles.dateBadgeMonth}>
            {format(eventDate, 'MMM').toUpperCase()}
          </Text>
          <Text style={styles.dateBadgeDay}>
            {format(eventDate, 'dd')}
          </Text>
        </View>

        {/* Registered badge */}
        {isRegistered && (
          <View style={styles.registeredBadge}>
            <Text style={styles.registeredBadgeText}>✓ Registered</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        {showStatus && <StatusBadge status={event.status} />}

        <Text style={styles.title} numberOfLines={2}>{event.title}</Text>

        {event.subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>{event.subtitle}</Text>
        )}

        {/* Meta row */}
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>🗓</Text>
            <Text style={styles.metaText}>
              {format(eventDate, 'EEE, dd MMM yyyy')}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>⏰</Text>
            <Text style={styles.metaText}>{event.startTime} – {event.endTime}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          {/* Speaker */}
          <View style={styles.speaker}>
            <View style={styles.speakerAvatar}>
              <Text style={styles.speakerInitial}>
                {event.speakerName.charAt(0)}
              </Text>
            </View>
            <Text style={styles.speakerName} numberOfLines={1}>
              {event.speakerName}
            </Text>
          </View>

          {/* Seats */}
          {seatsLabel() && (
            <Text style={[
              styles.seats,
              (event.seatsRemaining ?? 999) <= 5 && { color: Colors.warning },
              event.seatsRemaining === 0 && { color: Colors.error },
            ]}>
              {seatsLabel()}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  imageContainer: {
    height: 160,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: {
    fontSize: 48,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 4,
  },
  dateBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: Radius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
    minWidth: 46,
  },
  dateBadgeMonth: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: 1,
  },
  dateBadgeDay: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  registeredBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: Colors.success,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  registeredBadgeText: {
    fontSize: FontSize.xs,
    color: Colors.textInverse,
    fontWeight: '700',
  },
  content: {
    padding: Spacing.base,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
    marginBottom: Spacing.xs,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  title: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
    lineHeight: 24,
  },
  subtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  meta: {
    gap: 6,
    marginBottom: Spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaIcon: {
    fontSize: 13,
  },
  metaText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  speaker: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  speakerAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.xs,
  },
  speakerInitial: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textInverse,
  },
  speakerName: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '500',
    flex: 1,
  },
  seats: {
    fontSize: 11,
    color: Colors.success,
    fontWeight: '600',
  },
});
