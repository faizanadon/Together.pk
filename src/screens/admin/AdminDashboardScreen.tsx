import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, Spacing, Radius, Shadows } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { supabase, DB } from '../../lib/supabase';
import { LoadingSpinner } from '../../components/SharedComponents';

interface Stats {
  totalEvents: number;
  publishedEvents: number;
  totalRegistrations: number;
  totalUsers: number;
}

const StatCard = ({
  emoji,
  label,
  value,
  color,
}: {
  emoji: string;
  label: string;
  value: number;
  color: string;
}) => (
  <View style={[styles.statCard, Shadows.sm, { borderTopColor: color, borderTopWidth: 3 }]}>
    <Text style={styles.statEmoji}>{emoji}</Text>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const QuickAction = ({
  emoji,
  label,
  onPress,
  color,
}: {
  emoji: string;
  label: string;
  onPress: () => void;
  color?: string;
}) => (
  <TouchableOpacity
    style={[styles.quickAction, Shadows.sm]}
    onPress={onPress}
    activeOpacity={0.85}
  >
    <View style={[styles.quickActionIcon, { backgroundColor: (color || Colors.primary) + '15' }]}>
      <Text style={styles.quickActionEmoji}>{emoji}</Text>
    </View>
    <Text style={styles.quickActionLabel}>{label}</Text>
  </TouchableOpacity>
);

export const AdminDashboardScreen = ({ navigation }: any) => {
  const { profile, signOut } = useAuthStore();
  const [stats, setStats] = useState<Stats>({
    totalEvents: 0,
    publishedEvents: 0,
    totalRegistrations: 0,
    totalUsers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [events, published, registrations, users] = await Promise.all([
        supabase.from(DB.EVENTS).select('*', { count: 'exact', head: true }),
        supabase.from(DB.EVENTS).select('*', { count: 'exact', head: true }).eq('status', 'published'),
        supabase.from(DB.REGISTRATIONS).select('*', { count: 'exact', head: true }).eq('registration_status', 'confirmed'),
        supabase.from(DB.USERS).select('*', { count: 'exact', head: true }),
      ]);

      setStats({
        totalEvents: events.count || 0,
        publishedEvents: published.count || 0,
        totalRegistrations: registrations.count || 0,
        totalUsers: users.count || 0,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Sign out of admin panel?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: signOut },
      ]
    );
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Admin header */}
        <LinearGradient
          colors={['#1E0660', '#3B0CA8']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.headerWelcome}>Admin Panel</Text>
              <Text style={styles.headerName}>{profile?.fullName}</Text>
              <View style={styles.adminBadge}>
                <Text style={styles.adminBadgeText}>⚡ Administrator</Text>
              </View>
            </View>
            <TouchableOpacity onPress={handleSignOut} style={styles.signOutBtn}>
              <Text style={styles.signOutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Stats */}
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard emoji="📅" label="Total Events" value={stats.totalEvents} color={Colors.primary} />
            <StatCard emoji="✅" label="Published" value={stats.publishedEvents} color={Colors.success} />
            <StatCard emoji="🎟" label="Registrations" value={stats.totalRegistrations} color={Colors.secondary} />
            <StatCard emoji="👥" label="Total Users" value={stats.totalUsers} color={Colors.info} />
          </View>

          {/* Quick Actions */}
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <QuickAction
              emoji="➕"
              label="Create Event"
              onPress={() => navigation.navigate('CreateEvent')}
              color={Colors.success}
            />
            <QuickAction
              emoji="📋"
              label="Manage Events"
              onPress={() => navigation.navigate('EventList')}
              color={Colors.primary}
            />
            <QuickAction
              emoji="🔔"
              label="Send Notification"
              onPress={() => navigation.navigate('SendNotification')}
              color={Colors.secondary}
            />
            <QuickAction
              emoji="👥"
              label="Users"
              onPress={() => navigation.navigate('UserManagement')}
              color={Colors.info}
            />
          </View>

          {/* Navigation */}
          <Text style={styles.sectionTitle}>Management</Text>
          <View style={styles.navCard}>
            {[
              { emoji: '📅', label: 'Event List', desc: 'View and manage all events', screen: 'EventList' },
              { emoji: '📊', label: 'Registrations', desc: 'View event registrations', screen: 'EventList' },
              { emoji: '🔔', label: 'Notifications', desc: 'Push notification center', screen: 'SendNotification' },
              { emoji: '👥', label: 'User Management', desc: 'Manage users & assign admins', screen: 'UserManagement' },
            ].map(({ emoji, label, desc, screen }) => (
              <TouchableOpacity
                key={label}
                style={styles.navItem}
                onPress={() => navigation.navigate(screen)}
                activeOpacity={0.75}
              >
                <View style={styles.navItemIcon}>
                  <Text style={styles.navItemEmoji}>{emoji}</Text>
                </View>
                <View style={styles.navItemContent}>
                  <Text style={styles.navItemLabel}>{label}</Text>
                  <Text style={styles.navItemDesc}>{desc}</Text>
                </View>
                <Text style={styles.navItemArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundAlt },
  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.base,
    paddingBottom: Spacing['2xl'],
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerWelcome: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.65)',
    fontWeight: '500',
    marginBottom: 2,
  },
  headerName: {
    fontSize: FontSize.xl,
    fontWeight: '800',
    color: '#fff',
    marginBottom: Spacing.sm,
  },
  adminBadge: {
    backgroundColor: Colors.secondary + '30',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  adminBadgeText: {
    fontSize: FontSize.sm,
    color: Colors.secondary,
    fontWeight: '700',
  },
  signOutBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    marginTop: Spacing.xs,
  },
  signOutText: {
    fontSize: FontSize.sm,
    color: '#fff',
    fontWeight: '600',
  },
  content: {
    padding: Spacing.base,
    paddingBottom: Spacing['3xl'],
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: Spacing.base,
    marginBottom: Spacing.base,
    paddingHorizontal: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  statCard: {
    width: '47.5%',
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  statEmoji: { fontSize: 26, marginBottom: 6 },
  statValue: {
    fontSize: FontSize['2xl'],
    fontWeight: '900',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '500',
    textAlign: 'center',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  quickAction: {
    width: '47.5%',
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: Spacing.sm,
  },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionEmoji: { fontSize: 24 },
  quickActionLabel: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  navCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    gap: Spacing.md,
  },
  navItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.backgroundAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navItemEmoji: { fontSize: 18 },
  navItemContent: { flex: 1 },
  navItemLabel: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  navItemDesc: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  navItemArrow: {
    fontSize: 22,
    color: Colors.textTertiary,
  },
});
