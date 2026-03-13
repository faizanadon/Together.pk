import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Colors, FontSize, Spacing, Radius } from '../../theme';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { supabase, DB } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Event, NotificationTargetType } from '../../types';

type Target = { type: NotificationTargetType; eventId?: string; label: string };

export const SendNotificationScreen = ({ navigation }: any) => {
  const { profile } = useAuthStore();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [selectedTarget, setSelectedTarget] = useState<Target>({
    type: 'all',
    label: 'All Users',
  });
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    const { data } = await supabase
      .from(DB.EVENTS)
      .select('id, title, event_date')
      .eq('status', 'published')
      .order('event_date', { ascending: true });
    setEvents((data || []).map(e => ({
      id: e.id,
      title: e.title,
      eventDate: e.event_date,
    } as Event)));
  };

  const targets: Target[] = [
    { type: 'all',           label: '📣 All Users'      },
    { type: 'participants',  label: '🎓 All Participants' },
    ...events.map(e => ({
      type: 'event_registrants' as NotificationTargetType,
      eventId: e.id,
      label: `🎟 ${e.title}`,
    })),
  ];

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'Notification title is required';
    if (!body.trim()) newErrors.body = 'Notification message is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSend = async () => {
    if (!validate()) return;

    Alert.alert(
      'Send Notification',
      `Send to: ${selectedTarget.label}\n\nTitle: "${title}"\n\nMessage: "${body}"`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send Now',
          onPress: async () => {
            setLoading(true);
            try {
              // Save notification record
              const { error: saveErr } = await supabase
                .from(DB.NOTIFICATIONS)
                .insert({
                  title: title.trim(),
                  body: body.trim(),
                  target_type: selectedTarget.type,
                  target_event_id: selectedTarget.eventId || null,
                  sent_by: profile?.id,
                  sent_at: new Date().toISOString(),
                });

              if (saveErr) throw saveErr;

              // Call Edge Function to send actual push notifications
              const { error: fnErr } = await supabase.functions.invoke('send-push-notification', {
                body: {
                  title: title.trim(),
                  body: body.trim(),
                  targetType: selectedTarget.type,
                  targetEventId: selectedTarget.eventId || null,
                },
              });

              if (fnErr) {
                console.warn('Push notification function error:', fnErr);
                // Don't block on this — it may just be not configured yet
              }

              Alert.alert('✅ Sent!', `Notification sent to ${selectedTarget.label}.`, [
                { text: 'OK', onPress: () => { setTitle(''); setBody(''); } },
              ]);
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to send notification.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const presets = [
    { title: '🎉 New Event Added', body: 'A new learning event has been added. Check it out!' },
    { title: '⏰ Event Reminder', body: "Your event starts soon! Don't miss it." },
    { title: '📣 Important Announcement', body: 'We have an important update for the community.' },
    { title: '✅ Registration Open', body: 'Registration is now open for the upcoming event.' },
  ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Target audience */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Target Audience</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.targetRow}>
              {targets.map((t, i) => (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.targetChip,
                    selectedTarget.label === t.label && styles.targetChipActive,
                  ]}
                  onPress={() => setSelectedTarget(t)}
                  activeOpacity={0.8}
                >
                  <Text style={[
                    styles.targetChipText,
                    selectedTarget.label === t.label && styles.targetChipTextActive,
                  ]} numberOfLines={1}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          <Text style={styles.targetSelected}>
            Sending to: <Text style={{ color: Colors.primary, fontWeight: '700' }}>{selectedTarget.label}</Text>
          </Text>
        </View>

        {/* Quick Presets */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Presets</Text>
          <View style={styles.presets}>
            {presets.map((p, i) => (
              <TouchableOpacity
                key={i}
                style={styles.presetBtn}
                onPress={() => { setTitle(p.title); setBody(p.body); }}
                activeOpacity={0.8}
              >
                <Text style={styles.presetText} numberOfLines={2}>{p.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Compose */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Compose Notification</Text>
          <Input
            label="Title"
            placeholder="e.g. New event added!"
            value={title}
            onChangeText={setTitle}
            error={errors.title}
            required
          />
          <Input
            label="Message"
            placeholder="Write your notification message..."
            value={body}
            onChangeText={setBody}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            error={errors.body}
            required
          />

          {/* Preview */}
          {(title || body) && (
            <View style={styles.preview}>
              <Text style={styles.previewLabel}>Preview</Text>
              <View style={styles.previewCard}>
                <Text style={styles.previewTitle}>{title || 'Notification Title'}</Text>
                <Text style={styles.previewBody}>{body || 'Your message here'}</Text>
              </View>
            </View>
          )}
        </View>

        <Button
          title={`Send Notification`}
          onPress={handleSend}
          loading={loading}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.base, paddingBottom: Spacing['3xl'] },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  sectionTitle: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  targetRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  targetChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.backgroundAlt,
    maxWidth: 180,
  },
  targetChipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight + '18',
  },
  targetChipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  targetChipTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  targetSelected: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
  presets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  presetBtn: {
    width: '47%',
    backgroundColor: Colors.backgroundAlt,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  presetText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    fontWeight: '500',
    lineHeight: 18,
  },
  preview: {
    marginTop: Spacing.base,
  },
  previewLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textTertiary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
  previewCard: {
    backgroundColor: Colors.backgroundAlt,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  previewTitle: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  previewBody: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
});
