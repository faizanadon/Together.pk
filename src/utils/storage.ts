import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../lib/supabase';

const BUCKET = 'event-covers';
const MAX_SIZE_MB = 5;

// ─── Pick Image from Library ──────────────────────────────────────────────────

export const pickImage = async (): Promise<string | null> => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [16, 9],
    quality: 0.8,
  });

  if (result.canceled || !result.assets[0]) return null;
  return result.assets[0].uri;
};

// ─── Upload Image to Supabase Storage ─────────────────────────────────────────

export const uploadEventCover = async (
  localUri: string,
  eventId: string
): Promise<string | null> => {
  try {
    // Convert URI to Blob
    const response = await fetch(localUri);
    const blob = await response.blob();

    // Check file size
    if (blob.size > MAX_SIZE_MB * 1024 * 1024) {
      throw new Error(`Image must be smaller than ${MAX_SIZE_MB}MB`);
    }

    const ext = localUri.split('.').pop() || 'jpg';
    const filePath = `${eventId}/cover.${ext}`;

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(filePath, blob, {
        contentType: blob.type || `image/${ext}`,
        upsert: true,
      });

    if (error) throw error;

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(filePath);
    return data.publicUrl;
  } catch (error: any) {
    console.error('Upload error:', error.message);
    return null;
  }
};

// ─── Delete Event Cover ───────────────────────────────────────────────────────

export const deleteEventCover = async (eventId: string): Promise<void> => {
  try {
    const { data: list } = await supabase.storage
      .from(BUCKET)
      .list(eventId);

    if (list && list.length > 0) {
      const paths = list.map((f) => `${eventId}/${f.name}`);
      await supabase.storage.from(BUCKET).remove(paths);
    }
  } catch (err) {
    console.warn('Could not delete cover:', err);
  }
};
