import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, Spacing, Radius, Shadows } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { supabase, DB } from '../../lib/supabase';

const MenuItem = ({
  emoji,
  label,
  value,
  onPress,
  isSwitch,
  switchValue,
  onSwitchChange,
  danger,
}: {
  emoji: string;
  label: string;
  value?: string;
  onPress?: () => void;
  isSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (v: boolean) => void;
  danger?: boolean;
}) => (
  <TouchableOpacity
    style={styles.menuItem}
    onPress={onPress}
    disabled={isSwitch}
    activeOpacity={0.75}
  >
    <View style={[styles.menuIcon, danger && { backgroundColor: Colors.errorLight }]}>
      <Text style={styles.menuEmoji}>{emoji}</Text>
    </View>
    <Text style={[styles.menuLabel, danger && { color: Colors.error }]}>{label}</Text>
    {isSwitch ? (
      <Switch
        value={switchValue}
        onValueChange={onSwitchChange}
        trackColor={{ false: Colors.border, true: Colors.primaryLight }}
        thumbColor={switchValue ? Colors.primary : '#fff'}
      />
    ) : (
      <View style={styles.menuRight}>
        {value && <Text style={styles.menuValue}>{value}</Text>}
        {!danger && <Text style={styles.menuArrow}>›</Text>}
      </View>
    )}
  </TouchableOpacity>
);

export const ProfileScreen = () => {
  const { profile, signOut } = useAuthStore();
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    profile?.notificationsEnabled ?? true
  );

  const handleNotificationToggle = async (value: boolean) => {
    setNotificationsEnabled(value);
    await supabase
      .from(DB.USERS)
      .update({ notifications_enabled: value, updated_at: new Date().toISOString() })
      .eq('id', profile?.id);
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of Together.pk?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: signOut },
      ]
    );
  };

  const initials = (profile?.fullName || 'U')
    .split(' ')
    .slice(0, 2)
    .map(n => n.charAt(0))
    .join('')
    .toUpperCase();

  const authProviderLabel = {
    email: '✉️ Email',
    google: '🔵 Google',
    phone: '💬 WhatsApp',
  }[profile?.authProvider || 'email'];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile header */}
        <LinearGradient
          colors={['#3B0CA8', '#5B21B6']}
          style={styles.profileHeader}
        >
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.profileName}>{profile?.fullName || 'User'}</Text>
          <Text style={styles.profileEmail}>
            {profile?.email || profile?.phoneNumber || ''}
          </Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>
              {profile?.role === 'admin' ? '⚡ Admin' : '🎓 Participant'}
            </Text>
          </View>
        </LinearGradient>

        {/* Account Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.menuCard}>
            <MenuItem
              emoji="👤"
              label="Full Name"
              value={profile?.fullName || '—'}
              onPress={() => {}}
            />
            <MenuItem
              emoji="✉️"
              label="Email"
              value={profile?.email || '—'}
              onPress={() => {}}
            />
            <MenuItem
              emoji="📱"
              label="Phone"
              value={profile?.phoneNumber || '—'}
              onPress={() => {}}
            />
            <MenuItem
              emoji="🔑"
              label="Sign-in Method"
              value={authProviderLabel}
              onPress={() => {}}
            />
          </View>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.menuCard}>
            <MenuItem
              emoji="🔔"
              label="Push Notifications"
              isSwitch
              switchValue={notificationsEnabled}
              onSwitchChange={handleNotificationToggle}
            />
          </View>
        </View>

        {/* App info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.menuCard}>
            <MenuItem emoji="📋" label="Terms of Service" onPress={() => {}} />
            <MenuItem emoji="🔒" label="Privacy Policy" onPress={() => {}} />
            <MenuItem emoji="ℹ️" label="App Version" value="1.0.0" onPress={() => {}} />
          </View>
        </View>

        {/* Sign Out */}
        <View style={[styles.section, { marginBottom: Spacing['3xl'] }]}>
          <View style={styles.menuCard}>
            <MenuItem
              emoji="🚪"
              label="Sign Out"
              onPress={handleSignOut}
              danger
            />
          </View>
        </View>

        {/* Branding */}
        <View style={styles.branding}>
          <Text style={styles.brandingText}>Together</Text>
          <Text style={styles.brandingDomain}>.pk</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundAlt },
  profileHeader: {
    alignItems: 'center',
    paddingTop: Spacing.xl,
    paddingBottom: Spacing['2xl'],
    paddingHorizontal: Spacing.xl,
  },
  avatarContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.base,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
  },
  profileName: {
    fontSize: FontSize.xl,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: Spacing.md,
  },
  roleBadge: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  roleText: {
    fontSize: FontSize.sm,
    color: '#fff',
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.base,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textTertiary,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
    paddingHorizontal: 4,
  },
  menuCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.backgroundAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuEmoji: { fontSize: 18 },
  menuLabel: {
    flex: 1,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  menuValue: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  menuArrow: {
    fontSize: 20,
    color: Colors.textTertiary,
  },
  branding: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingBottom: Spacing['2xl'],
  },
  brandingText: {
    fontSize: FontSize.lg,
    fontWeight: '800',
    color: Colors.textTertiary,
  },
  brandingDomain: {
    fontSize: FontSize.lg,
    fontWeight: '800',
    color: Colors.secondary,
  },
});
