import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';
import * as Linking from 'expo-linking';
import { Colors, FontSize, Spacing, Radius, Shadows } from '../theme';
import { supabase } from '../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

interface AuthOptionProps {
  emoji: string;
  title: string;
  description: string;
  onPress: () => void;
  color?: string;
  loading?: boolean;
}

const AuthOption: React.FC<AuthOptionProps> = ({
  emoji,
  title,
  description,
  onPress,
  color = Colors.primary,
  loading = false,
}) => (
  <TouchableOpacity
    style={[styles.authOption, Shadows.sm]}
    onPress={onPress}
    activeOpacity={0.85}
    disabled={loading}
  >
    <View style={[styles.authOptionIcon, { backgroundColor: `${color}15` }]}>
      <Text style={styles.authOptionEmoji}>{emoji}</Text>
    </View>
    <View style={styles.authOptionText}>
      <Text style={styles.authOptionTitle}>{title}</Text>
      <Text style={styles.authOptionDesc}>{description}</Text>
    </View>
    <Text style={styles.authOptionArrow}>›</Text>
  </TouchableOpacity>
);

export const AuthMethodScreen = ({ navigation }: any) => {
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleWhatsApp = () => {
    navigation.navigate('WhatsAppOTP');
  };

  const handleEmail = () => {
    navigation.navigate('EmailAuth', { mode: 'login' });
  };

  const handleGoogle = async () => {
    try {
      setGoogleLoading(true);
      const redirectUrl = makeRedirectUri({ scheme: 'together-pk' });

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: true,
        },
      });

      if (error) throw error;
      if (!data.url) throw new Error('No OAuth URL');

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);

      if (result.type === 'success' && result.url) {
        const url = result.url;
        const params = new URLSearchParams(url.split('#')[1] || url.split('?')[1] || '');
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');

        if (accessToken && refreshToken) {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
        }
      }
    } catch (error: any) {
      Alert.alert('Google Sign In Failed', error.message || 'Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>Together.pk</Text>
          </View>
          <Text style={styles.headerTitle}>Join the community</Text>
          <Text style={styles.headerSubtitle}>
            Choose how you'd like to sign in or create your account
          </Text>
        </View>

        {/* Auth options */}
        <View style={styles.optionsSection}>
          <Text style={styles.sectionLabel}>CONTINUE WITH</Text>

          <AuthOption
            emoji="💬"
            title="WhatsApp"
            description="Sign in with your WhatsApp number via OTP"
            onPress={handleWhatsApp}
            color="#25D366"
          />

          <AuthOption
            emoji="✉️"
            title="Email Address"
            description="Sign in or create account with email"
            onPress={handleEmail}
            color={Colors.primary}
          />

          <AuthOption
            emoji="🔵"
            title="Google"
            description="Quick sign in with your Google account"
            onPress={handleGoogle}
            color="#4285F4"
            loading={googleLoading}
          />
        </View>

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>Secure & encrypted</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Trust signals */}
        <View style={styles.trustRow}>
          {['🔒 Private', '🛡 Secure', '✅ Verified'].map((item) => (
            <View key={item} style={styles.trustItem}>
              <Text style={styles.trustText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Terms */}
        <Text style={styles.terms}>
          By continuing, you agree to Together.pk's{' '}
          <Text style={styles.termsLink}>Terms of Service</Text>
          {' '}and{' '}
          <Text style={styles.termsLink}>Privacy Policy</Text>
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing['3xl'],
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.backgroundAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.base,
    marginBottom: Spacing.xl,
  },
  backArrow: {
    fontSize: 20,
    color: Colors.textPrimary,
  },
  header: {
    marginBottom: Spacing['2xl'],
  },
  headerBadge: {
    backgroundColor: Colors.primaryLight + '18',
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
    marginBottom: Spacing.md,
  },
  headerBadgeText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: FontSize['3xl'],
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  headerSubtitle: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  optionsSection: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textTertiary,
    letterSpacing: 1.5,
    marginBottom: Spacing.xs,
  },
  authOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: Spacing.md,
  },
  authOptionIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authOptionEmoji: {
    fontSize: 24,
  },
  authOptionText: {
    flex: 1,
  },
  authOptionTitle: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  authOptionDesc: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  authOptionArrow: {
    fontSize: 24,
    color: Colors.textTertiary,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.base,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.divider,
  },
  dividerText: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  trustRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  trustItem: {
    backgroundColor: Colors.backgroundAlt,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  trustText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  terms: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: {
    color: Colors.primary,
    fontWeight: '600',
  },
});
