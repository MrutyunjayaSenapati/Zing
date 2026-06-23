# Session Summary (June 23 2026)

## Goal
Build a production-quality Instagram clone mobile app using Expo SDK 56.

## Key Architecture Decisions
- **Expo Router** file-based routing under `src/app/`
- **@clerk/expo/legacy** for `useSignIn`/`useSignUp` (has `isLoaded`, `setActive`, `.create()`, `.prepareEmailAddressVerification()`, `.attemptEmailAddressVerification()`)
- **@clerk/expo** (signal API) for `useAuth` (has `isSignedIn`, `isLoaded`)
- **NativeWind v4.2.6** + **tailwindcss v3.4.19**
- **Zustand** for auth store (syncs Clerk session ID to Supabase)
- **TanStack Query** for server state
- **TypeScript paths**: `@/*` → `./src/*` with `ignoreDeprecations: "6.0"`

## Completed Phases
### Phase 1 — Project Setup ✅
- Installed all deps
- Created `src/` folder structure
- Configured Expo Router, NativeWind, TypeScript paths, `.env`
- Root layout with ClerkProvider, QueryClientProvider, GestureHandlerRootView, Stack, StatusBar
- Removed old App.tsx, switched to expo-router/entry

### Phase 2 — Authentication ✅
- Login screen: uses `useSignIn()` from `@clerk/expo/legacy`, calls `signIn.create({ strategy: "password", identifier, password })`, then `setActive({ session: result.createdSessionId })`
- Register screen: uses `useSignUp()` from `@clerk/expo/legacy`, calls `signUp.create({ emailAddress, password, username })`, then `.prepareEmailAddressVerification({ strategy: "email_code" })`, then `.attemptEmailAddressVerification({ code })`, then `setActive({ session: result.createdSessionId })`
- Forgot password screen: placeholder
- Protected routes: auth layout redirects signed-in users to tabs; tabs layout redirects unsigned users to login
- Google OAuth: not yet implemented
- `useAuth()` from `@clerk/expo` (signal API) — has `isSignedIn`, `isLoaded`

## Next Steps
- **Phase 3**: Database Schema — Supabase migrations (16 tables, RLS policies, storage buckets)
- After Phase 3: need to wire up OAuth flow and create the Supabase client with anon key

## Key Files
- `src/app/_layout.tsx` — Root layout with providers
- `src/app/(auth)/login.tsx` — Login screen (password flow)
- `src/app/(auth)/register.tsx` — Register screen (email verification flow)
- `src/app/(auth)/_layout.tsx` — Auth redirect guard
- `src/app/(tabs)/_layout.tsx` — Tab layout with auth guard
- `src/lib/supabase.ts` — Supabase client
- `src/types/index.ts` — TypeScript interfaces
- `src/store/auth-store.ts` — Zustand auth store

## Notes
- @clerk/expo has two APIs: signal-based (new) and legacy (use `@clerk/expo/legacy` for `useSignIn`/`useSignUp`)
- SignInFutureResource (signal API) does NOT have `setActive` or `isLoaded` — it uses `.password()` then `.finalize()`
- The legacy API uses the traditional `.create()` → `setActive()` pattern
- tsconfig uses `ignoreDeprecations: "6.0"` because TS 6.0 deprecated `baseUrl` without `paths`
