import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, Spacing, Radius, Shadows } from '../theme';
import { Button } from '../components/Button';
import { requestNotificationPermission } from '../lib/notifications';

const { height } = Dimensions.get('window');

interface Props {
  navigation: any;
  onComplete?: () => void;
}

export const NotificationPermissionScreen: React.FC<Props> = ({ navigation, onComplete }) => {
  const [loading, setLoading] = useState(false);

  const handleAllow = async () => {
    setLoading(true);
    await requestNotificationPermission();
    setLoading(false);
    handleContinue();
  };

  const handleContinue = () => {
    if (onComplete) {
      onComplete();
    } else {
      navigation.replace('Welcome');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Top gradient illustration */}
      <LinearGradient
        colors={['#3B0CA8', '#5B21B6', '#7C3AED']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.illustrationBg}
      >
        <View style={styles.iconStack}>
          <View style={[styles.notifCard, styles.notifCard1, Shadows.md]}>
            <Text style={styles.notifEmoji}>📅</Text>
            <View style={styles.notifLines}>
              <View style={[styles.notifLine, { width: 80 }]} />
              <View style={[styles.notifLine, { width: 55, marginTop: 6 }]} />
            </View>
          </View>
          <View style={[styles.notifCard, styles.notifCard2, Shadows.md]}>
            <Text style={styles.notifEmoji}>🔔</Text>
            <View style={styles.notifLines}>
              <View style={[styles.notifLine, { width: 90 }]} />
              <View style={[styles.notifLine, { width: 60, marginTop: 6 }]} />
            </View>
          </View>
          <View style={[styles.notifCard, styles.notifCard3, Shadows.md]}>
            <Text style={styles.notifEmoji}>🎓</Text>
            <View style={styles.notifLines}>
              <View style={[styles.notifLine, { width: 72 }]} />
              <View style={[styles.notifLine, { width: 48, marginTop: 6 }]} />
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Stay in the loop</Text>
        </View>

        <Text style={styles.title}>Never miss an event</Text>

        <Text style={styles.description}>
          Get instant notifications when new events are added, when registration opens, and important reminders before your events.
        </Text>

        {/* Benefits */}
        <View style={styles.benefitsList}>
          {[
            { emoji: '📣', text: 'New event announcements' },
            { emoji: '⏰', text: 'Event reminders before they start' },
            { emoji: '✅', text: 'Registration confirmation updates' },
          ].map(({ emoji, text }, i) => (
            <View key={i} style={styles.benefit}>
              <View style={styles.benefitIcon}>
                <Text style={styles.benefitEmoji}>{emoji}</Text>
              </View>
              <Text style={styles.benefitText}>{text}</Text>
            </View>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="Allow Notifications"
            onPress={handleAllow}
            loading={loading}
            variant="primary"
          />
          <TouchableOpacity onPress={handleContinue} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip for now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  illustrationBg: {
    height: height * 0.38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconStack: {
    width: 260,
    height: 200,
    position: 'relative',
  },
  notifCard: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: Radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    width: 200,
  },
  notifCard1: { top: 10, left: 0, transform: [{ rotate: '-4deg' }] },
  notifCard2: { top: 60, left: 20, zIndex: 2 },
  notifCard3: { top: 115, left: 30, transform: [{ rotate: '3deg' }] },
  notifEmoji: { fontSize: 22, marginRight: 10 },
  notifLines: {},
  notifLine: {
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing['2xl'],
  },
  badge: {
    backgroundColor: Colors.backgroundAlt,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
    marginBottom: Spacing.base,
  },
  badgeText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: FontSize['3xl'],
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: Spacing.base,
    lineHeight: 36,
  },
  description: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    lineHeight: 24,
    marginBottom: Spacing.xl,
  },
  benefitsList: {
    gap: Spacing.md,
    marginBottom: Spacing['2xl'],
  },
  benefit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  benefitIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.backgroundAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitEmoji: { fontSize: 20 },
  benefitText: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    fontWeight: '500',
    flex: 1,
  },
  actions: {
    gap: Spacing.md,
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  skipText: {
    fontSize: FontSize.base,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
});
