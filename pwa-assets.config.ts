import { defineConfig, minimal2023Preset } from "@vite-pwa/assets-generator/config";

// The logo fills its canvas, so the opaque icons only need matching corners.
const opaque = { padding: 0, resizeOptions: { background: "#15803d" } };

export default defineConfig({
  preset: {
    ...minimal2023Preset,
    transparent: { ...minimal2023Preset.transparent, padding: 0 },
    maskable: { ...minimal2023Preset.maskable, ...opaque },
    apple: { ...minimal2023Preset.apple, ...opaque },
  },
  images: ["public/logo.svg"],
});
