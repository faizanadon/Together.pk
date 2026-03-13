import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, Spacing, Radius, Shadows } from '../theme';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onDismiss?: () => void;
}

const { width } = Dimensions.get('window');

const CONFIGS: Record<ToastType, { bg: string; icon: string }> = {
  success: { bg: Colors.success,  icon: '✅' },
  error:   { bg: Colors.error,    icon: '❌' },
  info:    { bg: Colors.primary,  icon: 'ℹ️' },
  warning: { bg: Colors.warning,  icon: '⚠️' },
};

export const Toast: React.FC<ToastProps> = ({
  message,
  type = 'info',
  duration = 3000,
  onDismiss,
}) => {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity    = useRef(new Animated.Value(0)).current;

  const { bg, icon } = CONFIGS[type];

  useEffect(() => {
    // Slide in
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        tension: 80,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto-dismiss
    const timer = setTimeout(dismiss, duration);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss?.());
  };

  return (
    <Animated.View
      style={[
        styles.container,
        { backgroundColor: bg, top: insets.top + Spacing.sm },
        { transform: [{ translateY }], opacity },
        Shadows.lg,
      ]}
    >
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.message} numberOfLines={2}>{message}</Text>
      <TouchableOpacity onPress={dismiss} style={styles.closeBtn}>
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position:         'absolute',
    left:             Spacing.base,
    right:            Spacing.base,
    flexDirection:    'row',
    alignItems:       'center',
    paddingHorizontal:Spacing.base,
    paddingVertical:  Spacing.md,
    borderRadius:     Radius.xl,
    zIndex:           9999,
    gap:              Spacing.sm,
  },
  icon: {
    fontSize: 18,
  },
  message: {
    flex:       1,
    fontSize:   FontSize.sm,
    color:      '#FFFFFF',
    fontWeight: '600',
    lineHeight: 20,
  },
  closeBtn: {
    padding: 4,
  },
  closeText: {
    fontSize: 14,
    color:    'rgba(255,255,255,0.8)',
    fontWeight: '700',
  },
});
