import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, Spacing, Radius, Shadows } from '../theme';
import { Button } from '../components/Button';

const { width, height } = Dimensions.get('window');

const FEATURE_ITEMS = [
  { emoji: '🎓', title: 'Learn High-Ticket Closing', desc: 'World-class training events' },
  { emoji: '🤝', title: 'Community Driven', desc: 'Connect with top closers' },
  { emoji: '🚀', title: 'Launch Your Career', desc: 'Real skills, real results' },
];

export const WelcomeScreen = ({ navigation }: any) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      {/* Hero gradient background */}
      <LinearGradient
        colors={['#1E0660', '#3B0CA8', '#5B21B6']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={styles.heroBg}
      >
        {/* Decorative circles */}
        <View style={styles.decorCircle1} />
        <View style={styles.decorCircle2} />
        <View style={styles.decorCircle3} />

        {/* Hero content */}
        <SafeAreaView style={styles.heroContent} edges={['top']}>
          {/* Logo */}
          <Animated.View
            style={[styles.logoRow, { opacity: fadeAnim }]}
          >
            <View style={styles.logoIcon}>
              <Text style={styles.logoEmoji}>🤝</Text>
            </View>
            <View>
              <Text style={styles.logoTextMain}>Together</Text>
              <Text style={styles.logoTextDomain}>.pk</Text>
            </View>
          </Animated.View>

          {/* Hero headline */}
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >
            <Text style={styles.heroHeadline}>
              Master{'\n'}High-Ticket{'\n'}Closing
            </Text>
            <Text style={styles.heroSubline}>
              Pakistan's premier community for{'\n'}high-performance sales education
            </Text>
          </Animated.View>

          {/* Stats */}
          <Animated.View style={[styles.statsRow, { opacity: fadeAnim }]}>
            {[
              { value: '500+', label: 'Members' },
              { value: '30+', label: 'Events' },
              { value: '95%', label: 'Success rate' },
            ].map(({ value, label }) => (
              <View key={label} style={styles.stat}>
                <Text style={styles.statValue}>{value}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
            ))}
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>

      {/* Bottom card */}
      <View style={styles.bottomCard}>
        {/* Features */}
        <View style={styles.features}>
          {FEATURE_ITEMS.map(({ emoji, title, desc }) => (
            <View key={title} style={styles.featureItem}>
              <Text style={styles.featureEmoji}>{emoji}</Text>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>{title}</Text>
                <Text style={styles.featureDesc}>{desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="Get Started"
            onPress={() => navigation.navigate('AuthMethod')}
            variant="primary"
          />
          <View style={styles.loginRow}>
            <Text style={styles.loginLabel}>Already a member? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('AuthMethod')}>
              <Text style={styles.loginLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  heroBg: {
    flex: 0.55,
    position: 'relative',
    overflow: 'hidden',
  },
  decorCircle1: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255,255,255,0.05)',
    top: -60,
    right: -60,
  },
  decorCircle2: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(245,158,11,0.08)',
    bottom: 20,
    left: -40,
  },
  decorCircle3: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.04)',
    top: height * 0.12,
    right: 20,
  },
  heroContent: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.base,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: Spacing.xl,
  },
  logoIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: { fontSize: 24 },
  logoTextMain: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 22,
  },
  logoTextDomain: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.secondary,
    lineHeight: 16,
    marginTop: -2,
  },
  heroHeadline: {
    fontSize: FontSize['4xl'],
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 42,
    marginBottom: Spacing.md,
    letterSpacing: -0.5,
  },
  heroSubline: {
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.72)',
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.xl,
  },
  stat: {
    alignItems: 'flex-start',
  },
  statValue: {
    fontSize: FontSize['2xl'],
    fontWeight: '800',
    color: Colors.secondary,
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '500',
    marginTop: 2,
  },
  bottomCard: {
    flex: 0.45,
    backgroundColor: Colors.background,
    borderTopLeftRadius: Radius['3xl'],
    borderTopRightRadius: Radius['3xl'],
    marginTop: -Radius['3xl'],
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing.xl,
  },
  features: {
    gap: Spacing.md,
    marginBottom: Spacing.base,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  featureEmoji: { fontSize: 24 },
  featureText: { flex: 1 },
  featureTitle: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  featureDesc: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.base,
  },
  actions: {
    gap: Spacing.sm,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  loginLabel: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
  },
  loginLink: {
    fontSize: FontSize.base,
    color: Colors.primary,
    fontWeight: '700',
  },
});
