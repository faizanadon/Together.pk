import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Alert,
  TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Colors, FontSize, Spacing, Radius } from '../../theme';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { CoverImagePicker } from '../../components/CoverImagePicker';
import { LoadingSpinner } from '../../components/SharedComponents';
import { supabase, DB } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { EventFormData, EventStatus } from '../../types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

interface Props { navigation: any; route?: { params?: { eventId?: string } }; }

type Errors = Partial<Record<keyof EventFormData, string>>;

const BLANK: EventFormData = {
  title: '', subtitle: '', description: '', speakerName: '',
  eventDate: '', startTime: '', endTime: '',
  location: '', onlineLink: '',
  maxSeats: '', registrationDeadline: '',
  status: 'draft',
};

// ─── Status Selector ─────────────────────────────────────────────────────────

const STATUS_OPTIONS: { value: EventStatus; label: string; color: string }[] = [
  { value: 'draft',     label: '📝 Draft',     color: Colors.textTertiary },
  { value: 'published', label: '✅ Published', color: Colors.success      },
  { value: 'closed',    label: '🔒 Closed',    color: Colors.error        },
];

const StatusSelector = ({
  value, onChange,
}: { value: EventStatus; onChange: (v: EventStatus) => void }) => (
  <View style={ss.statusRow}>
    {STATUS_OPTIONS.map(opt => (
      <TouchableOpacity
        key={opt.value}
        style={[
          ss.statusBtn,
          value === opt.value && { borderColor: opt.color, backgroundColor: opt.color + '14' },
        ]}
        onPress={() => onChange(opt.value)}
        activeOpacity={0.8}
      >
        <Text style={[ss.statusBtnText, value === opt.value && { color: opt.color }]}>
          {opt.label}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
);

// ─── Section Wrapper ─────────────────────────────────────────────────────────

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={ss.section}>
    <Text style={ss.sectionTitle}>{title}</Text>
    {children}
  </View>
);

// ─── Main Screen ─────────────────────────────────────────────────────────────

export const CreateEventScreen: React.FC<Props> = ({ navigation, route }) => {
  const eventId    = route?.params?.eventId;
  const isEditing  = !!eventId;
  const { profile } = useAuthStore();

  const [form,         setForm]         = useState<EventFormData>(BLANK);
  const [coverImage,   setCoverImage]   = useState<string | null>(null);
  const [errors,       setErrors]       = useState<Errors>({});
  const [loading,      setLoading]      = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditing);

  // ── Scratch event id for image upload before save ──────────────────────────
  const [scratchId] = useState(
    eventId ?? `draft-${Date.now()}`
  );

  // ── Fetch existing event when editing ─────────────────────────────────────
  useEffect(() => {
    if (!isEditing) return;
    (async () => {
      try {
        const { data, error } = await supabase
          .from(DB.EVENTS).select('*').eq('id', eventId).single();
        if (error) throw error;
        setForm({
          title:                data.title        ?? '',
          subtitle:             data.subtitle      ?? '',
          description:          data.description   ?? '',
          speakerName:          data.speaker_name  ?? '',
          eventDate:            data.event_date    ?? '',
          startTime:            data.start_time    ?? '',
          endTime:              data.end_time      ?? '',
          location:             data.location      ?? '',
          onlineLink:           data.online_link   ?? '',
          maxSeats:             data.max_seats?.toString() ?? '',
          registrationDeadline: data.registration_deadline ?? '',
          status:               data.status        ?? 'draft',
        });
        if (data.cover_image) setCoverImage(data.cover_image);
      } catch (e: any) {
        Alert.alert('Error', e.message);
        navigation.goBack();
      } finally {
        setFetchLoading(false);
      }
    })();
  }, [eventId]);

  // ── Field helper ──────────────────────────────────────────────────────────
  const set = (k: keyof EventFormData, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: undefined }));
  };

  // ── Validation ────────────────────────────────────────────────────────────
  const validate = (): boolean => {
    const e: Errors = {};
    if (!form.title.trim())       e.title       = 'Title is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.speakerName.trim()) e.speakerName = 'Speaker name is required';
    if (!form.eventDate.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(form.eventDate))
      e.eventDate = 'Date required (YYYY-MM-DD)';
    if (!form.startTime.trim() || !/^\d{2}:\d{2}$/.test(form.startTime))
      e.startTime = 'Start time required (HH:MM)';
    if (!form.endTime.trim() || !/^\d{2}:\d{2}$/.test(form.endTime))
      e.endTime = 'End time required (HH:MM)';
    if (!form.location.trim() && !form.onlineLink.trim())
      e.location = 'Provide a physical location or online link';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        title:                form.title.trim(),
        subtitle:             form.subtitle.trim()             || null,
        description:          form.description.trim(),
        speaker_name:         form.speakerName.trim(),
        event_date:           form.eventDate.trim(),
        start_time:           form.startTime.trim(),
        end_time:             form.endTime.trim(),
        location:             form.location.trim()             || null,
        online_link:          form.onlineLink.trim()           || null,
        cover_image:          coverImage                        || null,
        max_seats:            form.maxSeats ? parseInt(form.maxSeats, 10) : null,
        registration_deadline:form.registrationDeadline.trim() || null,
        status:               form.status,
        updated_at:           new Date().toISOString(),
      };

      if (isEditing) {
        const { error } = await supabase.from(DB.EVENTS).update(payload).eq('id', eventId);
        if (error) throw error;
        Alert.alert('✅ Updated', 'Event updated successfully.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        const { error } = await supabase.from(DB.EVENTS).insert({
          ...payload,
          created_by: profile?.id,
          created_at: new Date().toISOString(),
        });
        if (error) throw error;
        Alert.alert('✅ Created', 'Event created successfully.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return <LoadingSpinner fullScreen />;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >
      <ScrollView
        style={ss.container}
        contentContainerStyle={ss.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Status */}
        <Section title="Event Status">
          <StatusSelector
            value={form.status}
            onChange={v => setForm(f => ({ ...f, status: v }))}
          />
        </Section>

        {/* Cover Image */}
        <Section title="Cover Image">
          <CoverImagePicker
            eventId={scratchId}
            currentImageUrl={coverImage}
            onUploaded={url => setCoverImage(url)}
          />
        </Section>

        {/* Basic Info */}
        <Section title="Basic Information">
          <Input label="Title"       placeholder="e.g. High-Ticket Closing Masterclass"
                 value={form.title}  onChangeText={v => set('title', v)}
                 error={errors.title} required />
          <Input label="Subtitle"   placeholder="Short catchy tagline"
                 value={form.subtitle} onChangeText={v => set('subtitle', v)} />
          <Input label="Description" placeholder="Full event description..."
                 value={form.description} onChangeText={v => set('description', v)}
                 multiline numberOfLines={5} textAlignVertical="top"
                 error={errors.description} required />
          <Input label="Speaker / Trainer" placeholder="e.g. Ahmed Raza Khan"
                 value={form.speakerName} onChangeText={v => set('speakerName', v)}
                 error={errors.speakerName} required />
        </Section>

        {/* Date & Time */}
        <Section title="Date & Time">
          <Input label="Event Date" placeholder="YYYY-MM-DD (e.g. 2025-06-20)"
                 value={form.eventDate} onChangeText={v => set('eventDate', v)}
                 error={errors.eventDate} required />
          <View style={ss.timeRow}>
            <View style={{ flex: 1 }}>
              <Input label="Start Time" placeholder="HH:MM"
                     value={form.startTime} onChangeText={v => set('startTime', v)}
                     error={errors.startTime} required />
            </View>
            <Text style={ss.arrow}>→</Text>
            <View style={{ flex: 1 }}>
              <Input label="End Time" placeholder="HH:MM"
                     value={form.endTime} onChangeText={v => set('endTime', v)}
                     error={errors.endTime} required />
            </View>
          </View>
          <Input label="Registration Deadline" placeholder="YYYY-MM-DD (optional)"
                 value={form.registrationDeadline}
                 onChangeText={v => set('registrationDeadline', v)} />
        </Section>

        {/* Location */}
        <Section title="Location">
          <Input label="Physical Address" placeholder="e.g. Expo Centre, Lahore"
                 value={form.location} onChangeText={v => set('location', v)}
                 error={errors.location} />
          <Input label="Online Meeting Link" placeholder="https://meet.google.com/..."
                 value={form.onlineLink} onChangeText={v => set('onlineLink', v)}
                 keyboardType="url" autoCapitalize="none" />
          <Text style={ss.locationHint}>
            💡 You can set both — participants will see whichever applies.
          </Text>
        </Section>

        {/* Capacity */}
        <Section title="Capacity">
          <Input label="Max Seats (optional)" placeholder="Leave blank for unlimited"
                 value={form.maxSeats} onChangeText={v => set('maxSeats', v)}
                 keyboardType="number-pad" />
        </Section>

        {/* Actions */}
        <View style={ss.actions}>
          <Button
            title={loading ? 'Saving...' : isEditing ? 'Update Event' : 'Create Event'}
            onPress={handleSubmit}
            loading={loading}
          />
          <Button title="Cancel" onPress={() => navigation.goBack()} variant="ghost" />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export const EditEventScreen = (props: Props) => <CreateEventScreen {...props} />;

const ss = StyleSheet.create({
  container:   { flex: 1, backgroundColor: Colors.backgroundAlt },
  scroll:      { padding: Spacing.base, paddingBottom: Spacing['4xl'] },
  section: {
    backgroundColor: Colors.surface,
    borderRadius:    Radius.xl,
    padding:         Spacing.base,
    marginBottom:    Spacing.sm,
    borderWidth:     1,
    borderColor:     Colors.cardBorder,
  },
  sectionTitle: {
    fontSize:     FontSize.base,
    fontWeight:   '700',
    color:        Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  statusRow:    { flexDirection: 'row', gap: Spacing.sm },
  statusBtn: {
    flex:         1,
    paddingVertical: Spacing.sm,
    alignItems:   'center',
    borderRadius: Radius.lg,
    borderWidth:  1.5,
    borderColor:  Colors.border,
  },
  statusBtnText: {
    fontSize:   FontSize.sm,
    fontWeight: '700',
    color:      Colors.textSecondary,
  },
  timeRow:    { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  arrow:      { fontSize: 20, color: Colors.textTertiary, paddingTop: Spacing.xl },
  locationHint: {
    fontSize:  FontSize.xs,
    color:     Colors.textTertiary,
    marginTop: -Spacing.sm,
    lineHeight: 18,
  },
  actions:    { gap: Spacing.sm, marginTop: Spacing.sm },
});
