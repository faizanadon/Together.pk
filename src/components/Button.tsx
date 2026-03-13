import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, Radius, Spacing, Shadows, Gradients } from '../theme';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'gold';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  loading = false,
  disabled = false,
  style,
  textStyle,
  icon,
  fullWidth = true,
}) => {
  const isDisabled = disabled || loading;

  const sizeStyles = {
    sm: { height: 38, paddingHorizontal: Spacing.base, fontSize: FontSize.sm },
    md: { height: 48, paddingHorizontal: Spacing.lg, fontSize: FontSize.base },
    lg: { height: 56, paddingHorizontal: Spacing.xl, fontSize: FontSize.md },
  };

  if (variant === 'primary' || variant === 'gold') {
    const gradientColors = variant === 'gold'
      ? Gradients.gold as [string, string]
      : Gradients.primary as [string, string];

    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.85}
        style={[fullWidth && { width: '100%' }]}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.base,
            { height: sizeStyles[size].height, paddingHorizontal: sizeStyles[size].paddingHorizontal },
            Shadows.md,
            isDisabled && styles.disabled,
            style,
          ]}
        >
          {loading ? (
            <ActivityIndicator color={Colors.textInverse} />
          ) : (
            <View style={styles.content}>
              {icon && <View style={styles.icon}>{icon}</View>}
              <Text style={[
                styles.textBase,
                styles.textPrimary,
                { fontSize: sizeStyles[size].fontSize },
                textStyle,
              ]}>
                {title}
              </Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const variantStyles: Record<string, ViewStyle> = {
    secondary: { backgroundColor: Colors.backgroundAlt, borderWidth: 1, borderColor: Colors.cardBorder },
    outline:   { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Colors.primary },
    ghost:     { backgroundColor: 'transparent' },
    danger:    { backgroundColor: Colors.error },
  };

  const variantTextColors: Record<string, string> = {
    secondary: Colors.primary,
    outline:   Colors.primary,
    ghost:     Colors.primary,
    danger:    Colors.textInverse,
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.75}
      style={[
        styles.base,
        { height: sizeStyles[size].height, paddingHorizontal: sizeStyles[size].paddingHorizontal },
        variantStyles[variant],
        isDisabled && styles.disabled,
        fullWidth && { width: '100%' },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variantTextColors[variant]} />
      ) : (
        <View style={styles.content}>
          {icon && <View style={styles.icon}>{icon}</View>}
          <Text style={[
            styles.textBase,
            { color: variantTextColors[variant], fontSize: sizeStyles[size].fontSize },
            textStyle,
          ]}>
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: Spacing.sm,
  },
  textBase: {
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  textPrimary: {
    color: Colors.textInverse,
  },
  disabled: {
    opacity: 0.5,
  },
});
