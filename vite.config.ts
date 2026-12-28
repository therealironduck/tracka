import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    VitePWA({
      // New versions wait until the user accepts them in UpdatePrompt.vue.
      registerType: "prompt",
      workbox: {
        // Lets the very first service worker control the page that installed it. Without this, the
        // next version would not wait for that page.
        clientsClaim: true,
      },
      includeAssets: ["favicon.ico", "logo.svg", "apple-touch-icon-180x180.png"],
      manifest: {
        id: "/",
        name: "Tracka",
        short_name: "Tracka",
        description: "A simple calorie tracker",
        lang: "en",
        start_url: "/",
        display: "standalone",
        theme_color: "#e17100",
        background_color: "#fafaf9",
        icons: [
          { src: "pwa-64x64.png", sizes: "64x64", type: "image/png" },
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
});
