import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  RefreshControl,
} from 'react-native';
import { Colors, FontSize, Spacing, Radius, Shadows } from '../../theme';
import { Avatar, LoadingSpinner, EmptyState, ErrorState } from '../../components/SharedComponents';
import { supabase, DB } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { UserProfile } from '../../types';

export const UserManagementScreen = () => {
  const { profile: currentAdmin } = useAuthStore();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const fetchUsers = useCallback(async () => {
    try {
      setError(null);
      const { data, error: usersErr } = await supabase
        .from(DB.USERS)
        .select('*')
        .order('created_at', { ascending: false });

      if (usersErr) throw usersErr;

      setUsers((data || []).map(u => ({
        id: u.id,
        fullName: u.full_name || 'Unknown',
        email: u.email,
        phoneNumber: u.phone_number,
        authProvider: u.auth_provider,
        role: u.role,
        whatsappVerified: u.whatsapp_verified,
        emailVerified: u.email_verified,
        googleLinked: u.google_linked,
        notificationsEnabled: u.notifications_enabled,
        pushToken: u.push_token,
        avatarUrl: u.avatar_url,
        createdAt: u.created_at,
        updatedAt: u.updated_at,
      })));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggleAdmin = (user: UserProfile) => {
    if (user.id === currentAdmin?.id) {
      Alert.alert('Cannot modify', 'You cannot change your own admin status.');
      return;
    }

    const isCurrentlyAdmin = user.role === 'admin';
    Alert.alert(
      isCurrentlyAdmin ? 'Remove Admin' : 'Assign Admin',
      isCurrentlyAdmin
        ? `Remove admin access from ${user.fullName}?`
        : `Grant admin access to ${user.fullName}? They will have full admin privileges.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: isCurrentlyAdmin ? 'Remove' : 'Assign',
          style: isCurrentlyAdmin ? 'destructive' : 'default',
          onPress: async () => {
            const newRole = isCurrentlyAdmin ? 'participant' : 'admin';
            const { error } = await supabase
              .from(DB.USERS)
              .update({ role: newRole, updated_at: new Date().toISOString() })
              .eq('id', user.id);

            if (error) {
              Alert.alert('Error', error.message);
            } else {
              // Record admin assignment
              if (newRole === 'admin') {
                await supabase.from(DB.ADMIN_ASSIGNMENTS).insert({
                  user_id: user.id,
                  assigned_by: currentAdmin?.id,
                  assigned_at: new Date().toISOString(),
                });
              }
              fetchUsers();
            }
          },
        },
      ]
    );
  };

  const filtered = users.filter(u => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      u.fullName.toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.phoneNumber || '').includes(q)
    );
  });

  const admins = filtered.filter(u => u.role === 'admin');
  const participants = filtered.filter(u => u.role === 'participant');

  const renderUser = ({ item }: { item: UserProfile }) => {
    const isAdmin = item.role === 'admin';
    const isSelf = item.id === currentAdmin?.id;

    return (
      <View style={[styles.userCard, Shadows.sm]}>
        <Avatar name={item.fullName} size={44} />
        <View style={styles.userContent}>
          <View style={styles.userHeader}>
            <Text style={styles.userName} numberOfLines={1}>{item.fullName}</Text>
            {isAdmin && (
              <View style={styles.adminBadge}>
                <Text style={styles.adminBadgeText}>⚡ Admin</Text>
              </View>
            )}
          </View>
          <Text style={styles.userContact} numberOfLines={1}>
            {item.email || item.phoneNumber || '—'}
          </Text>
          <View style={styles.userMeta}>
            <Text style={styles.userProvider}>
              {{email:'✉️',google:'🔵',phone:'💬'}[item.authProvider]} {item.authProvider}
            </Text>
          </View>
        </View>
        {!isSelf && (
          <TouchableOpacity
            style={[
              styles.roleBtn,
              isAdmin
                ? { borderColor: Colors.error, backgroundColor: Colors.errorLight }
                : { borderColor: Colors.primary, backgroundColor: Colors.backgroundAlt }
            ]}
            onPress={() => handleToggleAdmin(item)}
            activeOpacity={0.8}
          >
            <Text style={[
              styles.roleBtnText,
              { color: isAdmin ? Colors.error : Colors.primary }
            ]}>
              {isAdmin ? 'Remove\nAdmin' : 'Make\nAdmin'}
            </Text>
          </TouchableOpacity>
        )}
        {isSelf && (
          <View style={styles.selfBadge}>
            <Text style={styles.selfBadgeText}>You</Text>
          </View>
        )}
      </View>
    );
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (error) return <ErrorState message={error} onRetry={fetchUsers} />;

  return (
    <View style={styles.container}>
      {/* Stats bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{users.length}</Text>
          <Text style={styles.statLabel}>Total Users</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{admins.length}</Text>
          <Text style={styles.statLabel}>Admins</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{participants.length}</Text>
          <Text style={styles.statLabel}>Participants</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, email, or phone..."
          placeholderTextColor={Colors.textTertiary}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={styles.searchClear}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={[
          ...(admins.length ? [{ type: 'section', label: `Admins (${admins.length})` }] : []),
          ...admins.map(u => ({ type: 'user', data: u })),
          ...(participants.length ? [{ type: 'section', label: `Participants (${participants.length})` }] : []),
          ...participants.map(u => ({ type: 'user', data: u })),
        ] as any[]}
        keyExtractor={(item, i) => item.type === 'section' ? `sec-${i}` : item.data.id}
        contentContainerStyle={[styles.list, filtered.length === 0 && { flex: 1 }]}
        renderItem={({ item }) => {
          if (item.type === 'section') {
            return <Text style={styles.sectionLabel}>{item.label}</Text>;
          }
          return renderUser({ item: item.data });
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchUsers(); }}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            emoji="👥"
            title="No users found"
            description={search ? `No results for "${search}"` : 'No users have signed up yet.'}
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
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FontSize.xl,
    fontWeight: '900',
    color: Colors.secondary,
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.sm,
  },
  searchIcon: { fontSize: 16 },
  searchInput: {
    flex: 1,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    paddingVertical: Spacing.sm,
  },
  searchClear: {
    fontSize: 16,
    color: Colors.textTertiary,
    fontWeight: '700',
  },
  list: { padding: Spacing.base },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textTertiary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
    paddingHorizontal: 4,
  },
  userCard: {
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
  userContent: { flex: 1 },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 3,
    flexWrap: 'wrap',
  },
  userName: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
  },
  adminBadge: {
    backgroundColor: Colors.secondary + '25',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  adminBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.warning,
  },
  userContact: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  userMeta: {},
  userProvider: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    textTransform: 'capitalize',
  },
  roleBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    minWidth: 60,
  },
  roleBtnText: {
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 16,
  },
  selfBadge: {
    backgroundColor: Colors.backgroundAlt,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  selfBadgeText: {
    fontSize: 12,
    color: Colors.textTertiary,
    fontWeight: '700',
  },
});
