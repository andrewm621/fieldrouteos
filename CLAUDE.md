# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Dev server with Turbopack
npm run build        # Production build (type-checks included)
npm run lint         # ESLint
npm run start        # Start production server
```

No test framework is configured. Verify changes with `npm run build`.

## Environment

Required in `.env.local` (see `.env.local.example`):
- `NEXT_PUBLIC_MAPBOX_TOKEN` — Mapbox GL map rendering + address autocomplete
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anonymous key

## Architecture

**FieldRouteOS** is a photographer team management tool. Users add photographers (with home addresses) and shoots (job locations), then use proximity search to find which photographers are closest to a given shoot.

### Stack
Next.js 15 (App Router) · React 19 · TypeScript · Supabase (Postgres + Auth) · Mapbox GL · Tailwind CSS v4 (oklch color system) · shadcn/ui (Radix primitives) · React Hook Form + Zod · Framer Motion

### Data flow
All state lives client-side. The single-page app loads at `/` via `Dashboard` component:

1. **Data hooks** (`use-photographers.ts`, `use-shoots.ts`) — fetch from Supabase on mount, expose CRUD methods that optimistically update local state then sync to DB.
2. **Dashboard** (`dashboard.tsx`) — orchestrates everything: sidebar with photographer/shoot lists, form dialogs, map, proximity panel. All form submit handlers live here.
3. **Proximity search** (`use-proximity-search.ts`) — when a shoot is selected, computes distances to all photographers client-side using `@turf/distance`. Returns sorted results with `isWithinRadius` flags.
4. **Map** (`map-with-radius.tsx`) — Mapbox GL instance managed via refs. Photographer/shoot markers rendered as DOM elements. Circle overlay drawn with `@turf/circle`.

### Auth flow
Supabase Auth with email/password, magic links, and OAuth callback (`/auth/callback`). Middleware (`src/middleware.ts`) refreshes session cookies on every request. Unauthenticated users redirect to `/login`.

### Supabase
- Schema in `supabase/schema.sql` — three tables: `photographers`, `shoots`, `assignments`
- RLS enabled on all tables; policies allow all CRUD for authenticated users
- Two client factories: `lib/supabase/client.ts` (browser singleton) and `lib/supabase/server.ts` (SSR with cookie handling)

### Key patterns
- **Form reset on edit**: `useForm` `defaultValues` only apply on mount. Both form components use a `useEffect` that calls `reset()` when `open` becomes `true` to repopulate fields.
- **Dynamic colors**: Photographers have an oklch color. Sidebar icons use `color-mix(in oklch, <color> 15%, transparent)` as inline style for tinted backgrounds. Map markers use inline `borderColor`.
- **Reduced motion**: `useReducedMotion()` hook gates all Framer Motion animations.
- **Address autocomplete**: Uses Mapbox Searchbox API with browser geolocation `proximity` biasing.
- **Path alias**: `@/*` maps to `src/*`.

### Component conventions
- UI primitives live in `components/ui/` (shadcn/ui — don't modify directly unless theming)
- Feature components use Framer Motion `AnimatePresence` with `useReducedMotion` guard
- Buttons always have visible text labels (not icon-only)
- Toast notifications via `sonner` (`toast.success/error/info`)
