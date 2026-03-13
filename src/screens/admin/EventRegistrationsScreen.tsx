import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Colors, FontSize, Spacing, Radius, Shadows } from '../../theme';
import { LoadingSpinner, EmptyState, ErrorState, Avatar } from '../../components/SharedComponents';
import { supabase, DB } from '../../lib/supabase';
import { Registration } from '../../types';
import { format, parseISO } from 'date-fns';

export const EventRegistrationsScreen = ({ route }: any) => {
  const { eventId, eventTitle } = route.params;
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRegistrations = async () => {
    try {
      setError(null);
      const { data, error: regErr } = await supabase
        .from(DB.REGISTRATIONS)
        .select(`
          *,
          user:profiles (*)
        `)
        .eq('event_id', eventId)
        .eq('registration_status', 'confirmed')
        .order('created_at', { ascending: false });

      if (regErr) throw regErr;

      setRegistrations((data || []).map(r => ({
        id: r.id,
        userId: r.user_id,
        eventId: r.event_id,
        registrationStatus: r.registration_status,
        createdAt: r.created_at,
        user: r.user ? {
          id: r.user.id,
          fullName: r.user.full_name || 'Unknown',
          email: r.user.email,
          phoneNumber: r.user.phone_number,
          authProvider: r.user.auth_provider,
          role: r.user.role,
          whatsappVerified: r.user.whatsapp_verified,
          emailVerified: r.user.email_verified,
          googleLinked: r.user.google_linked,
          notificationsEnabled: r.user.notifications_enabled,
          pushToken: r.user.push_token,
          avatarUrl: r.user.avatar_url,
          createdAt: r.user.created_at,
          updatedAt: r.user.updated_at,
        } : undefined,
      })));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchRegistrations(); }, []);

  const providerIcon: Record<string, string> = {
    email: '✉️',
    google: '🔵',
    phone: '💬',
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (error) return <ErrorState message={error} onRetry={fetchRegistrations} />;

  return (
    <View style={styles.container}>
      {/* Stats bar */}
      <View style={styles.statsBar}>
        <Text style={styles.statsTitle}>"{eventTitle}"</Text>
        <View style={styles.statsCount}>
          <Text style={styles.statsCountValue}>{registrations.length}</Text>
          <Text style={styles.statsCountLabel}>registrations</Text>
        </View>
      </View>

      <FlatList
        data={registrations}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.list, registrations.length === 0 && { flex: 1 }]}
        renderItem={({ item, index }) => (
          <View style={[styles.card, Shadows.sm]}>
            <Text style={styles.cardIndex}>{index + 1}</Text>
            <Avatar name={item.user?.fullName || 'U'} size={44} />
            <View style={styles.cardContent}>
              <Text style={styles.cardName}>{item.user?.fullName || '—'}</Text>
              <Text style={styles.cardContact}>
                {item.user?.email || item.user?.phoneNumber || '—'}
              </Text>
              <View style={styles.cardMeta}>
                <Text style={styles.cardProvider}>
                  {providerIcon[item.user?.authProvider || 'email']} {item.user?.authProvider}
                </Text>
                <Text style={styles.cardDate}>
                  Registered {format(parseISO(item.createdAt), 'dd MMM')}
                </Text>
              </View>
            </View>
          </View>
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchRegistrations(); }}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            emoji="👥"
            title="No registrations yet"
            description="No one has registered for this event yet."
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundAlt },
  statsBar: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statsTitle: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
    flex: 1,
    marginRight: Spacing.base,
  },
  statsCount: {
    alignItems: 'center',
  },
  statsCountValue: {
    fontSize: FontSize['2xl'],
    fontWeight: '900',
    color: Colors.secondary,
    lineHeight: 26,
  },
  statsCountLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  list: { padding: Spacing.base },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: Spacing.md,
  },
  cardIndex: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textTertiary,
    width: 20,
    textAlign: 'right',
  },
  cardContent: { flex: 1 },
  cardName: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  cardContact: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  cardMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardProvider: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    textTransform: 'capitalize',
  },
  cardDate: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
});
