import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, Spacing } from '../theme';

interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightElement?: React.ReactNode;
  gradient?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  onBack,
  rightElement,
  gradient = true,
}) => {
  const insets = useSafeAreaInsets();

  const Content = () => (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.row}>
        {onBack ? (
          <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.backPlaceholder} />
        )}

        <View style={styles.titleBlock}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {subtitle && <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>}
        </View>

        <View style={styles.rightSlot}>
          {rightElement ?? <View style={styles.backPlaceholder} />}
        </View>
      </View>
    </View>
  );

  if (gradient) {
    return (
      <LinearGradient
        colors={['#3B0CA8', '#5B21B6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Content />
      </LinearGradient>
    );
  }

  return (
    <View style={{ backgroundColor: Colors.background }}>
      <Content />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.base,
    paddingBottom:     Spacing.base,
  },
  row: {
    flexDirection:  'row',
    alignItems:     'center',
  },
  backBtn: {
    width:           40,
    height:          40,
    borderRadius:    20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems:      'center',
    justifyContent:  'center',
  },
  backIcon: {
    fontSize:   20,
    color:      '#fff',
    fontWeight: '600',
  },
  backPlaceholder: {
    width: 40,
  },
  titleBlock: {
    flex:      1,
    alignItems:'center',
  },
  title: {
    fontSize:   FontSize.lg,
    fontWeight: '700',
    color:      '#FFFFFF',
  },
  subtitle: {
    fontSize: FontSize.sm,
    color:    'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  rightSlot: {
    width:      40,
    alignItems: 'flex-end',
  },
});
