# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LoveBites is a mobile-first money transfer application built with React, Vite, TypeScript, and Capacitor for cross-platform deployment (iOS/Android). It uses Descope for authentication and is designed for sending virtual currency ("Bites") between users.

## Commands

**Development:**
```bash
npm run dev          # Start development server on port 8080
npm run build        # Production build
npm run build:dev    # Development mode build
npm run preview      # Preview production build
```

**Testing:**
```bash
npm test             # Run all tests (Vitest)
npm run test:watch   # Watch mode for tests
```

**Code Quality:**
```bash
npm run lint         # Run ESLint
```

**Note:** Tests require setup file at `test/setup.ts` which mocks Capacitor plugins, ResizeObserver, localStorage, and toast notifications.

## Architecture

### Authentication Flow
- Uses **Descope** for OTP-based phone authentication (SMS)
- `AuthContext.tsx` wraps Descope SDK and provides:
  - `requestCode()`: Sends OTP to phone number
  - `login()`: Verifies OTP code
  - User state management with localStorage persistence
  - Balance tracking (Bites = cents)
- Descope configuration in `App.tsx` with project ID from `VITE_DESCOPE_PROJECT_ID`
- Phone numbers are formatted to E.164 format (+1XXXXXXXXXX) before API calls

### State Management
- **React Context API** for global state (no Redux/Zustand)
- `AuthContext`: User authentication, balance, onboarding state
- `TransactionsContext`: Transaction history (currently in-memory)
- **React Query** (`@tanstack/react-query`) for server state management

### API Integration
- API wrapper in `src/lib/api.ts` provides `apiFetch()` function
- Configuration in `src/lib/config.ts` with `VITE_API_URL` environment variable
- Endpoints: `/api/transfers`, `/api/balance`, `/api/history`, `/api/contacts`, `/health`
- Authentication tokens from Descope SDK must be passed to `apiFetch()`

### Mobile (Capacitor)
- Capacitor config targets iOS and Android builds
- App ID: `app.lovable.c3731ad12c21485f9096a643ab75a2c4`
- Uses Capacitor plugins: `@capacitor/haptics`, `@capacitor/status-bar`, `@capacitor/app`
- Web directory: `dist/`
- Development points to hosted Lovable instance, production uses local build

### Routing
- React Router v6 with routes defined in `App.tsx`
- Main routes: `/`, `/dashboard`, `/transactions`, `/top-up`, `/profile`, `/admin`
- **Important:** All custom routes must be added ABOVE the catch-all `*` route (NotFound page)

### Styling
- **shadcn/ui** components in `src/components/ui/`
- **Tailwind CSS** with custom configuration
- Path alias `@/` maps to `src/` directory
- Dark theme configuration with `next-themes`

## Project Structure

```
src/
├── components/
│   ├── ui/           # shadcn/ui components
│   ├── auth/         # Authentication components
│   ├── layout/       # Layout components (NavBar, etc.)
│   ├── profile/      # Profile-related components
│   ├── send/         # Send money flow components
│   └── onboarding/   # First-time user onboarding
├── contexts/
│   ├── AuthContext.tsx         # Authentication state
│   └── TransactionsContext.tsx # Transaction history
├── hooks/            # Custom React hooks
├── lib/
│   ├── api.ts        # API fetch wrapper
│   ├── config.ts     # Environment configuration
│   ├── types.ts      # TypeScript interfaces
│   ├── utils.ts      # Utility functions
│   ├── format.ts     # Formatting helpers
│   └── mockData.ts   # Mock data for development
└── pages/            # Route pages
```

## Key Concepts

**Bites Currency:**
- 1 Bite = 1 cent USD
- Stored as integers (15000 Bites = $150.00)
- XRP conversion ratio may be displayed in UI

**User Roles:**
- `user`: Standard user account
- `admin`: Administrative access (see Admin page)

**Contact Management:**
- Contacts can be registered (have LoveBites account) or unregistered
- Unregistered contacts show "Invite" option
- See `docs/backend-invite-api.md` for backend invite implementation details

## Environment Variables

Required in `.env` file:
```
VITE_DESCOPE_PROJECT_ID=P35li13iGFyIPTkWcVE4sXVBci6k
VITE_API_URL=http://localhost:8000
```

## Testing Notes

- Test setup mocks Capacitor Haptics API
- ResizeObserver and localStorage are polyfilled in tests
- Toast notifications (`sonner`) are mocked with `vi.fn()`
- Tests use `@testing-library/react` and `@testing-library/jest-dom`
- Test files located in `src/hooks/__tests__/` and `src/lib/__tests__/`
