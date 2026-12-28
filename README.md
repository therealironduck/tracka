# Tracka

> [!WARNING]
> This project is vibe-coded and only intended for my personal use. Use it at your own risk, and don't expect support.

A simple calorie tracker, installable as a PWA. Built with Vite, Vue 3, TypeScript and Tailwind CSS.

```bash
bun install
bun run dev       # dev server (no service worker)
bun run build     # type-check and build to dist/
bun run preview   # serve the build, including the service worker
bun run icons     # regenerate the PNG/ICO icons from public/logo.svg
```

## Deployment

Every push to `main` is built and deployed to GitHub Pages by `.github/workflows/deploy.yml`.
The app expects to be served from the root of a domain, so Pages needs a custom domain.

### Product search

The search calls the Supabase Edge Function in `supabase/functions/search-products`, which is deployed separately.
It needs two secrets, set in the Supabase dashboard under Edge Functions → Secrets:

- `PRODUCT_API_URL`: base URL of the [product search API](docs/search-api.md), reachable from the internet
- `PRODUCT_API_TOKEN`: its bearer token
