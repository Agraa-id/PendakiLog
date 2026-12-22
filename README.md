# PendakiLog

Expo React Native demo app for exploring a sample mountain catalog, with Supabase Auth.

## Setup

1. Install the project dependencies:

   ```bash
   npm install
   ```

2. Create a Supabase project and copy `.env.example` to `.env.local`. Set
   `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` using the
   project URL and publishable/anon key from the Supabase dashboard. Never use
   a `service_role` key in the app.

3. Optionally run the SQL in
   [`supabase/migrations/20260501000000_create_mountain_logs.sql`](./supabase/migrations/20260501000000_create_mountain_logs.sql)
   in the Supabase SQL Editor. It creates the `mountain_logs` table for
   account-owned records and enables row-level security. The current user-facing
   catalog is simulated data in `src/services/mountainService.ts`; it does not
   write to this table.

4. Start Expo:

   ```bash
   npx expo start
   ```

The app supports email sign-up, email/password sign-in, session restoration,
sign-out, and protected app routes. Native sessions are persisted with
`expo-secure-store`. On web, session storage is memory-only because SecureStore
is not supported there.

The mountain cards and detail pages are demo content, not official trail
information. Check with the relevant basecamp before using real routes, prices,
or status information.

## Testing push notifications on Android

Remote push notifications are not supported in Expo Go on Android. The project
includes `expo-dev-client` and a `development` build profile for testing:

1. Register an Android app in Firebase with package name `com.pendakilog.app`.
   Put its `google-services.json` in the project root; `app.json` references it.
2. Link the project to EAS with `npx eas-cli@latest init` if it is not linked.
3. Build and install the development client:

   ```bash
   npx eas-cli@latest build --platform android --profile development
   ```

4. Start Metro and open the installed PendakiLog development build:

   ```bash
   npx expo start --dev-client --tunnel
   ```

To send push notifications through Expo, configure an FCM V1 service-account
key for the Android app in EAS. Keep that private key out of source control.

Local notifications remain available in Expo Go. The push token is a technical
device address for server-sent notifications; it does not send an SOS or a
location.
