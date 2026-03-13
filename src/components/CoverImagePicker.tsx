import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, Spacing, Radius } from '../theme';
import { pickImage, uploadEventCover } from '../utils/storage';

interface CoverImagePickerProps {
  eventId: string;
  currentImageUrl?: string | null;
  onUploaded: (url: string) => void;
}

export const CoverImagePicker: React.FC<CoverImagePickerProps> = ({
  eventId,
  currentImageUrl,
  onUploaded,
}) => {
  const [localUri, setLocalUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const displayUri = localUri || currentImageUrl;

  const handlePick = async () => {
    const uri = await pickImage();
    if (!uri) return;

    setLocalUri(uri);
    setUploading(true);

    try {
      const publicUrl = await uploadEventCover(uri, eventId);
      if (publicUrl) {
        onUploaded(publicUrl);
      } else {
        Alert.alert('Upload Failed', 'Could not upload image. Please try again.');
        setLocalUri(null);
      }
    } catch (e: any) {
      Alert.alert('Error', e.message);
      setLocalUri(null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePick}
      activeOpacity={0.85}
      disabled={uploading}
    >
      {displayUri ? (
        <View style={styles.previewContainer}>
          <Image source={{ uri: displayUri }} style={styles.preview} resizeMode="cover" />
          <View style={styles.previewOverlay}>
            {uploading ? (
              <View style={styles.uploadingBadge}>
                <ActivityIndicator size="small" color="#fff" />
                <Text style={styles.uploadingText}>Uploading...</Text>
              </View>
            ) : (
              <View style={styles.changeBadge}>
                <Text style={styles.changeText}>📷  Change Cover</Text>
              </View>
            )}
          </View>
        </View>
      ) : (
        <LinearGradient
          colors={['#EDE8FF', '#F7F4FF']}
          style={styles.placeholder}
        >
          {uploading ? (
            <>
              <ActivityIndicator color={Colors.primary} />
              <Text style={styles.placeholderText}>Uploading...</Text>
            </>
          ) : (
            <>
              <Text style={styles.placeholderEmoji}>🖼</Text>
              <Text style={styles.placeholderTitle}>Add Cover Image</Text>
              <Text style={styles.placeholderSub}>16:9 ratio recommended · Max 5 MB</Text>
            </>
          )}
        </LinearGradient>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.base,
    borderWidth: 1.5,
    borderColor: Colors.cardBorder,
    borderStyle: 'dashed',
  },
  placeholder: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  placeholderEmoji: { fontSize: 32 },
  placeholderTitle: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.primary,
  },
  placeholderSub: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  previewContainer: {
    height: 160,
    position: 'relative',
  },
  preview: {
    width: '100%',
    height: '100%',
  },
  previewOverlay: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  changeBadge: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.full,
  },
  changeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: FontSize.sm,
  },
  uploadingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.full,
  },
  uploadingText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: FontSize.sm,
  },
});
