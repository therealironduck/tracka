# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Goal

Tracka is a simple personal calorie tracker, live at https://tracka.jkniest.de. The core ideas:

- Installable as a PWA on phone and desktop
- Food logging with a barcode scanner, in the style of YAZIO
- Sign-in with Google
- Data stored centrally in Supabase

## Status

Done: Vite + Vue 3 + TypeScript shell with a logo and a basic layout for signed-in users (Today and Settings pages), food logging per day in four meals (breakfast, lunch, dinner, snacks) with a product search, PWA setup, automatic deployment, oxlint and oxfmt, a workflow that runs lint, format check and build on every pull request, Supabase project (`cpwmauucvvhuwyqkahov`, Frankfurt) with a Google-only login screen. There are no tests yet.

Next: the barcode scanner.

## Commands

Use bun, not npm. The version is pinned through `packageManager` in `package.json`, and CI uses the same one.

```bash
bun install
bun run dev       # dev server on :5173, without a service worker
bun run build     # type-check (tsc) and build to dist/
bun run preview   # serve the build on :4173, including the service worker
bun run icons     # regenerate the PNG/ICO icons from public/logo.svg
bun run lint      # oxlint, including type-aware rules (lint:fix applies fixes)
bun run format    # format with oxfmt (format:check only reports)
```

PWA behaviour (install, offline, updates) can only be tested with `build` + `preview`, or on the live site.

## Architecture

- **No server of our own for the app.** The app is a static site, and the browser talks to Supabase directly. Only calls that need a secret go through a Supabase Edge Function. The repo and the shipped code are public, so only the Supabase URL and publishable key may appear in them. Row-level security on every table is what protects the data. The `service_role`/secret key and the Google client secret never belong here.
- **Composables.** Shared state and logic live in composables in `src/composables/` (`useX()`), not in loose exported functions.
- **Auth.** `src/supabase.ts` holds the client, `useAuth()` the shared session state and the sign-in/sign-out functions. `App.vue` shows `LoginScreen.vue` until a user is signed in, then `AppLayout.vue`. The app starts with the user from the stored session and refreshes it in the background, so it also opens offline. New sign-ups are turned off in the Supabase dashboard, so only existing accounts can sign in. Redirect URLs must match the allow list there exactly, including the missing trailing slash.
- **Test user.** The dev server shows a "Sign in as test user" button that uses the credentials from the git-ignored `.env` (see `.env.example`). The user lives in the real Supabase project, next to the real data. The code (`TestSignIn.vue`, `useTestSignIn()`) must stay behind `import.meta.env.DEV`, so that builds never contain the credentials.
- **Product search.** `useProductSearch()` calls the Edge Function `supabase/functions/search-products/`, which passes the query on to the product API. It exists to hide that API's address and token, which are the function secrets `PRODUCT_API_URL` and `PRODUCT_API_TOKEN` in Supabase, and it only accepts signed-in users.
- **Food log.** `useDay()` holds the selected day, `useFoodLog()` its entries and the functions to change them. `TodayPage.vue` shows them and opens `AddFoodDialog.vue` (search, then quantity) and `EditFoodDialog.vue`. Each row in `food_entries` has the barcode and a copy of the product's name and values per 100 g/ml, so that later changes to the product data don't alter past days. `amount` is in the product's unit. `client_id` is created on the device, so that a retry after a lost response doesn't add an entry twice.
- **Database.** Migrations are in `supabase/migrations/` and are applied to Supabase separately, before the app that needs them is deployed. File names must match the versions recorded there. Update `src/database.types.ts` with every migration. New tables need row-level security, and `revoke all` from `anon` and `authenticated` before granting what the app needs, because Supabase grants everything by default.
- **Edge Functions.** They run on Deno, so oxlint and the build skip `supabase/functions/`. Check them with `deno check`. The deploy workflow only publishes the app, so functions have to be deployed to Supabase separately.
- **Styling.** Tailwind CSS 4 through `@tailwindcss/vite`, with utility classes in the templates. `amber` is the main color, `stone` the neutral one, and `dark:` follows the system setting. `src/style.css` only imports Tailwind and is where a `@theme` would go. oxfmt sorts the classes.
- **Layout and routes.** `AppLayout.vue` holds the navigation (tab bar at the bottom on phones, sidebar from `md` up) and shows the current page from `src/pages/`. Routes are in `src/router.ts` and use hash URLs. `main.ts` installs the router only after `init()`, because the router changes the URL that Supabase reads after the Google redirect.
- **Type-checking.** TypeScript 7 checks `.vue` files itself through `@vue/content-mapper`, which replaces `vue-tsc`. It is still an alpha, so its version is pinned exactly. `tsc` only runs it with `--runExternalCode`. The mapper is configured in `tsconfig.vue.json`, which only the build uses, because oxlint reads `tsconfig.app.json` and does not support content mappers yet.
- **PWA.** `vite-plugin-pwa` generates the manifest and service worker from `vite.config.ts`. New versions wait (`registerType: "prompt"`) until the user accepts them in `UpdatePrompt.vue`. `useAppUpdate()` registers the service worker and checks for updates every hour and whenever the app comes back to the foreground. Accepting reloads every open tab, which discards unsaved form input.
- **Icons.** The files in `public/` other than `logo.svg` are generated and committed. The brand color `#e17100` (Tailwind's `amber-600`) is repeated in `public/logo.svg`, `pwa-assets.config.ts`, `vite.config.ts` and `index.html`.
- **Deployment.** Every push to `main` goes live through `.github/workflows/deploy.yml` (GitHub Pages). The app is built for the root of the domain, so `therealironduck.github.io/tracka/` is not a working address.

## Constraints for planned features

- Safari on iPhone lacks the native `BarcodeDetector` API, so the scanner needs a library. The camera requires HTTPS (or localhost).
- Product data comes from the product API, which indexes Open Food Facts and also finds products by barcode.
