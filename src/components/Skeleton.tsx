import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Radius, Spacing } from '../theme';

interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  borderRadius = Radius.sm,
  style,
}) => {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.9] });

  return (
    <Animated.View
      style={[
        styles.base,
        { width: width as any, height, borderRadius, opacity },
        style,
      ]}
    />
  );
};

// ─── Preset Skeletons ─────────────────────────────────────────────────────────

export const EventCardSkeleton = () => (
  <View style={styles.card}>
    <Skeleton height={160} borderRadius={0} />
    <View style={styles.cardBody}>
      <Skeleton width={80}  height={22} style={{ marginBottom: Spacing.sm }} />
      <Skeleton width="90%" height={20} style={{ marginBottom: Spacing.xs }} />
      <Skeleton width="60%" height={16} style={{ marginBottom: Spacing.md }} />
      <Skeleton width="70%" height={14} style={{ marginBottom: Spacing.xs }} />
      <Skeleton width="50%" height={14} />
    </View>
  </View>
);

export const EventListSkeleton = () => (
  <>
    {[1, 2, 3].map(i => <EventCardSkeleton key={i} />)}
  </>
);

const styles = StyleSheet.create({
  base: {
    backgroundColor: Colors.shimmer,
  },
  card: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
    backgroundColor: Colors.card,
    marginBottom: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  cardBody: {
    padding: Spacing.base,
  },
});
