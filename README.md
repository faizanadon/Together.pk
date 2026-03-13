# Together.pk — Mobile App

A premium event-based learning platform for Pakistan's high-ticket closing community. Built with **React Native (Expo)** and **Supabase**.

---

## ✨ Features

### Participants
- Sign up / sign in via **WhatsApp OTP**, **Email**, or **Google OAuth**
- Browse upcoming published events
- View full event details (speaker, time, location, seat availability)
- Register for events (one registration per event)
- View all registered events (upcoming & past)
- Push notification support
- Profile management

### Admins
- Separate admin dashboard
- Create / edit / delete events with cover image upload
- Publish / unpublish / close registration
- View all registrations per event
- Send push notifications to all users, participants, or event registrants
- Manage users — search and assign / remove admin role

---

## 🛠 Tech Stack

| Layer          | Technology                          |
|----------------|-------------------------------------|
| Mobile         | React Native (Expo SDK 51)          |
| Navigation     | React Navigation v6                 |
| Auth           | Supabase Auth (OTP/Email/Google)    |
| Database       | Supabase (PostgreSQL + RLS)         |
| Realtime       | Supabase Realtime subscriptions     |
| Storage        | Supabase Storage (event covers)     |
| Push Notifs    | Expo Notifications + Edge Function  |
| State          | Zustand                             |
| Build / Deploy | EAS Build (iOS + Android)           |

---

## 🚀 Quick Start

### 1. Prerequisites

```bash
node >= 18
npm >= 9
expo-cli (installed globally or via npx)
```

### 2. Clone & install

```bash
git clone https://github.com/your-org/together-pk.git
cd together-pk
npm install
```

### 3. Environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB=xxx.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS=xxx.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_CLIENT_ID_ANDROID=xxx.apps.googleusercontent.com
```

### 4. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. In the **SQL Editor**, run (in order):
   - `supabase/migrations/001_schema.sql`
   - `supabase/migrations/002_storage.sql`
3. Enable auth providers:
   - **Email** — enable, set "Confirm email" to your preference
   - **Phone** — enable, connect Twilio (for WhatsApp OTP: use `channel: 'whatsapp'` in Twilio settings)
   - **Google** — enable, add Client ID from Google Cloud Console

### 5. Create your first admin

After signing up in the app with your email:

```sql
-- Run in Supabase SQL Editor
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-admin@email.com';
```

### 6. Run the app

```bash
npx expo start          # Opens Expo dev tools
npx expo start --ios    # iOS simulator
npx expo start --android # Android emulator / device
```

---

## 📱 Building for Production

### EAS Build setup

```bash
npm install -g eas-cli
eas login
eas build:configure
```

Update `eas.json` with your Apple/Google credentials.

### Android (APK / AAB)

```bash
# Internal testing APK
eas build --platform android --profile preview

# Production AAB for Play Store
eas build --platform android --profile production
```

### iOS (IPA)

```bash
# Development / TestFlight
eas build --platform ios --profile preview

# App Store submission
eas build --platform ios --profile production
eas submit --platform ios
```

---

## 🔔 Push Notifications Setup

### Deploy the Edge Function

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Deploy function
supabase functions deploy send-push-notification

# Set service role key (required by the function)
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### How it works

1. When a user logs in, their **Expo push token** is saved to `profiles.push_token`
2. Admins send notifications from the **Send Notification** screen
3. A Supabase record is saved to `public.notifications`
4. The **Edge Function** is called, which fetches eligible push tokens and sends to the **Expo Push API** in batches of 100

---

## 🔐 Auth Flows

### WhatsApp OTP
1. User enters Pakistani mobile number (`03xx xxxxxxx`)
2. App formats to E.164: `+923xxxxxxxxx`
3. Supabase sends OTP via Twilio WhatsApp channel
4. User enters 6-digit code
5. `supabase.auth.verifyOtp()` creates/signs in user
6. DB trigger auto-creates profile as `participant`

### Email
1. User enters name + email + password
2. `supabase.auth.signUp()` creates user
3. Confirmation email sent (configurable)
4. On login: `supabase.auth.signInWithPassword()`

### Google OAuth
1. `supabase.auth.signInWithOAuth({ provider: 'google' })`
2. Opens browser via `expo-web-browser`
3. Redirect back to app with tokens
4. Session set, profile created/updated by DB trigger

---

## 🏗 Project Structure

```
together-pk/
├── App.tsx                    # Root entry — auth phase routing
├── app.json                   # Expo config
├── eas.json                   # EAS build profiles
├── metro.config.js            # Metro bundler config
│
├── src/
│   ├── theme/
│   │   └── index.ts           # Colors, typography, spacing, shadows
│   ├── types/
│   │   └── index.ts           # All TypeScript interfaces
│   ├── lib/
│   │   ├── supabase.ts        # Supabase client
│   │   └── notifications.ts   # Expo push notification helpers
│   ├── store/
│   │   └── authStore.ts       # Zustand auth state
│   ├── hooks/
│   │   ├── useEvents.ts       # Event fetching + realtime
│   │   ├── useRegistrations.ts# Registration CRUD
│   │   └── useProfile.ts      # Profile read/update
│   ├── utils/
│   │   ├── dateUtils.ts       # Date/time formatting helpers
│   │   ├── validation.ts      # Form validation rules
│   │   └── storage.ts         # Image upload to Supabase Storage
│   ├── components/
│   │   ├── Button.tsx         # Gradient/outline/ghost variants
│   │   ├── Input.tsx          # Validated input field
│   │   ├── EventCard.tsx      # Event list card
│   │   ├── CoverImagePicker.tsx # Image upload component
│   │   ├── Header.tsx         # Gradient page header
│   │   ├── Skeleton.tsx       # Loading skeleton animations
│   │   ├── Toast.tsx          # In-app notifications
│   │   └── SharedComponents.tsx # EmptyState, ErrorState, Avatar, etc.
│   ├── navigation/
│   │   ├── AuthNavigator.tsx      # Notification perm → Welcome → Auth
│   │   ├── ParticipantNavigator.tsx # Bottom tabs + event stack
│   │   └── AdminNavigator.tsx       # Admin stack navigator
│   └── screens/
│       ├── SplashScreen.tsx
│       ├── NotificationPermissionScreen.tsx
│       ├── WelcomeScreen.tsx
│       ├── AuthMethodScreen.tsx
│       ├── WhatsAppOTPScreen.tsx
│       ├── EmailAuthScreen.tsx
│       ├── participant/
│       │   ├── UpcomingEventsScreen.tsx
│       │   ├── EventDetailsScreen.tsx
│       │   ├── MyRegistrationsScreen.tsx
│       │   └── ProfileScreen.tsx
│       └── admin/
│           ├── AdminDashboardScreen.tsx
│           ├── CreateEventScreen.tsx   (+ EditEventScreen export)
│           ├── EventListScreen.tsx
│           ├── EventRegistrationsScreen.tsx
│           ├── SendNotificationScreen.tsx
│           └── UserManagementScreen.tsx
│
└── supabase/
    ├── config.toml
    ├── migrations/
    │   ├── 001_schema.sql     # Tables, RLS, triggers, seed data
    │   └── 002_storage.sql    # Storage buckets + policies
    └── functions/
        └── send-push-notification/
            └── index.ts       # Expo Push API Edge Function
```

---

## 🗃 Database Schema

```
profiles          — extends auth.users (id, full_name, role, push_token…)
events            — event details (title, date, status, speaker…)
registrations     — user ↔ event link (user_id, event_id, status)
notifications     — push notification log (title, body, target_type…)
admin_assignments — audit trail of admin role grants
```

All tables use **Row Level Security (RLS)**:
- Participants can only read their own data + published events
- Admins have full CRUD access
- Auth triggers auto-create participant profiles on signup

---

## ⚙️ Google OAuth Configuration

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 credentials for:
   - **Web** (for Supabase redirect)
   - **iOS** (bundle ID: `com.togetherpk.app`)
   - **Android** (package: `com.togetherpk.app`)
3. Add redirect URI: `https://your-project.supabase.co/auth/v1/callback`
4. Add your client IDs to `.env`
5. In Supabase Dashboard → Auth → Providers → Google: paste Web Client ID + Secret

---

## 🌐 Twilio WhatsApp OTP Setup

1. Create a Twilio account at [twilio.com](https://twilio.com)
2. Get a WhatsApp-enabled number or use Twilio Sandbox
3. In Supabase Dashboard → Auth → Providers → Phone:
   - Enable Phone provider
   - Set **SMS Provider** to Twilio
   - Enter Account SID, Auth Token, Message Service SID
4. In your Twilio WhatsApp settings, set the channel to WhatsApp

---

## 🎨 Design System

The app uses a custom design system defined in `src/theme/index.ts`:

| Token      | Values                              |
|------------|-------------------------------------|
| Primary    | `#3B0CA8` (deep royal purple)       |
| Secondary  | `#F59E0B` (warm gold)               |
| Accent     | `#7C3AED` (vibrant violet)          |
| Background | `#FFFFFF` / `#F7F4FF` (soft tint)   |
| Text       | `#1A1033` / `#6B6280` / `#9E98B0`  |
| Success    | `#059669`                           |
| Error      | `#DC2626`                           |

---

## 🧪 Testing

```bash
# Type checking
npx tsc --noEmit

# Lint
npx eslint src --ext .ts,.tsx

# Run on device
npx expo start --tunnel   # for physical device testing
```

---

## 📦 Key Dependencies

| Package                        | Purpose                         |
|--------------------------------|---------------------------------|
| `@supabase/supabase-js`        | Backend/Auth/Realtime/Storage   |
| `expo-notifications`           | Push notifications               |
| `expo-auth-session`            | Google OAuth flow               |
| `expo-image-picker`            | Cover image selection           |
| `@react-navigation/native`     | Navigation container            |
| `@react-navigation/bottom-tabs`| Tab bar navigation              |
| `expo-linear-gradient`         | Gradient backgrounds & buttons  |
| `zustand`                      | Lightweight state management    |
| `date-fns`                     | Date formatting utilities       |
| `react-native-reanimated`      | Smooth animations               |

---

## 🔑 Admin Setup Checklist

- [ ] Run both SQL migration files in Supabase
- [ ] Enable Email, Phone (Twilio), and Google auth providers
- [ ] Deploy Edge Function for push notifications
- [ ] Promote first admin: `UPDATE profiles SET role='admin' WHERE email='...'`
- [ ] Configure Supabase Storage buckets (002_storage.sql)
- [ ] Add Google service files (`google-services.json`, `GoogleService-Info.plist`)
- [ ] Set EAS project ID in `app.json`
- [ ] Build with EAS

---

## 📄 License

MIT © Together.pk
