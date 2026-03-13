// ─── User & Auth ─────────────────────────────────────────────────────────────

export type UserRole = 'participant' | 'admin';
export type AuthProvider = 'email' | 'google' | 'phone';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string | null;
  phoneNumber: string | null;
  authProvider: AuthProvider;
  role: UserRole;
  whatsappVerified: boolean;
  emailVerified: boolean;
  googleLinked: boolean;
  notificationsEnabled: boolean;
  pushToken: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Events ──────────────────────────────────────────────────────────────────

export type EventStatus = 'draft' | 'published' | 'closed';

export interface Event {
  id: string;
  title: string;
  subtitle: string | null;
  description: string;
  speakerName: string;
  eventDate: string;         // ISO date string
  startTime: string;         // HH:mm
  endTime: string;           // HH:mm
  location: string | null;
  onlineLink: string | null;
  coverImage: string | null;
  maxSeats: number | null;
  registrationDeadline: string | null;
  status: EventStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  // Computed fields
  registrationCount?: number;
  isRegistered?: boolean;
  seatsRemaining?: number | null;
}

// ─── Registrations ────────────────────────────────────────────────────────────

export type RegistrationStatus = 'confirmed' | 'cancelled' | 'waitlisted';

export interface Registration {
  id: string;
  userId: string;
  eventId: string;
  registrationStatus: RegistrationStatus;
  createdAt: string;
  event?: Event;
  user?: UserProfile;
}

// ─── Notifications ────────────────────────────────────────────────────────────

export type NotificationTargetType = 'all' | 'participants' | 'event_registrants';

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  targetType: NotificationTargetType;
  targetEventId: string | null;
  sentBy: string;
  sentAt: string;
}

// ─── Admin Assignments ────────────────────────────────────────────────────────

export interface AdminAssignment {
  id: string;
  userId: string;
  assignedBy: string;
  assignedAt: string;
}

// ─── Navigation ──────────────────────────────────────────────────────────────

export type RootStackParamList = {
  Splash: undefined;
  NotificationPermission: undefined;
  Auth: undefined;
};

export type AuthStackParamList = {
  Welcome: undefined;
  AuthMethod: undefined;
  WhatsAppOTP: { phone: string };
  EmailAuth: { mode: 'login' | 'signup' };
};

export type ParticipantTabParamList = {
  UpcomingEvents: undefined;
  MyRegistrations: undefined;
  Profile: undefined;
};

export type ParticipantStackParamList = {
  Tabs: undefined;
  EventDetails: { eventId: string };
};

export type AdminStackParamList = {
  AdminDashboard: undefined;
  EventList: undefined;
  CreateEvent: undefined;
  EditEvent: { eventId: string };
  EventRegistrations: { eventId: string; eventTitle: string };
  SendNotification: undefined;
  UserManagement: undefined;
};

// ─── Form State ──────────────────────────────────────────────────────────────

export interface EventFormData {
  title: string;
  subtitle: string;
  description: string;
  speakerName: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  onlineLink: string;
  maxSeats: string;
  registrationDeadline: string;
  status: EventStatus;
}

// ─── API Response ─────────────────────────────────────────────────────────────

export interface ApiError {
  message: string;
  code?: string;
}
