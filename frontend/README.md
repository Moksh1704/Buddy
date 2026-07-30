# Dashboard Frontend — Scaffold

A production-ready React 19 + TypeScript scaffold for a SaaS dashboard,
built to consume an existing FastAPI backend. This scaffold ships
**routing, layout, sidebar, navbar, theming, and global styles only** —
no business pages, no mock APIs.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS · React Router 6 · Axios ·
TanStack Query · React Hook Form · Zod · Framer Motion · Lucide React

## Getting started

```bash
npm install
cp .env.example .env   # set VITE_API_BASE_URL to your FastAPI backend
npm run dev
```

## Folder structure

```
src/
  app/
    providers/        # Cross-cutting React context (Theme, Query, Router)
    routes.tsx         # The single URL → page mapping
  components/
    layout/            # AppLayout, Sidebar, Navbar — structural chrome
    ui/                 # Reusable primitives (Button, Avatar, Logo)
  config/
    env.ts              # Validated access to environment variables
    navigation.ts        # Sidebar link data
  lib/
    axios.ts              # Configured HTTP client for the FastAPI backend
    queryClient.ts        # TanStack Query defaults
    utils.ts               # cn() class-name merge helper
  pages/
    DashboardPage.tsx       # Placeholder root route
    PlaceholderPage.tsx      # Reusable "coming soon" stub for nav routes
    NotFoundPage.tsx          # 404
  types/
    navigation.ts              # Shared nav-related types
  index.css                     # Design tokens + Tailwind layers
  main.tsx, App.tsx              # Entry point
```

## Why it's structured this way

- **One HTTP client** (`lib/axios.ts`). Every future API module imports
  `apiClient` instead of calling `axios` directly, so base URL, headers,
  and error shape live in one place.
- **One QueryClient** (`lib/queryClient.ts`). Consistent caching/retry
  defaults for every `useQuery`/`useMutation` added later.
- **Config as data, not JSX** (`config/navigation.ts`). The sidebar
  renders whatever this array contains — extending navigation never
  requires editing `Sidebar.tsx`.
- **One route table** (`app/routes.tsx`). Adding a business page later
  is a one-line addition here, not a change to layout or nav.
- **Provider composition in one file** (`app/providers/AppProviders.tsx`).
  New app-wide concerns (auth, i18n, toasts) get added here, not
  scattered across `main.tsx`.
- **Design tokens as CSS variables** (`index.css` + `tailwind.config.ts`).
  Components use semantic classes (`bg-surface`, `text-secondary`)
  instead of hex values, so the whole theme can change by editing one
  file.

## Theming

Dark is the default and fully designed theme, per the brief. Toggling
is already wired end-to-end (`ThemeProvider` → `useTheme()` → the
sun/moon control in the navbar) so the mechanism is real, not
decorative — light-theme token values exist but haven't been visually
tuned since no business UI exists yet to validate them against.

## What's intentionally not here

- No feature/API modules — nothing to call yet without real endpoints.
- No auth — `lib/axios.ts` has a documented, currently-empty
  interceptor slot for attaching tokens once the backend's auth
  scheme is confirmed.
- No forms — React Hook Form + Zod are installed and ready; the first
  real form should add a `schemas/` file per feature and a
  `components/form` primitive set as needed.
- No business pages — `PlaceholderPage` stands in at every nav
  destination so routing/layout can be verified end to end.

## Conventions for the next contributor

- New primitives go in `components/ui/`; they must accept `className`
  and merge it with `cn()`, and must not import feature/page code.
- New pages go in `pages/`, get one entry in `app/routes.tsx`, and one
  entry in `config/navigation.ts` if they belong in the sidebar.
- New API calls go through `lib/axios.ts`'s `apiClient`, wrapped in a
  TanStack Query hook colocated with the feature that owns the data.
