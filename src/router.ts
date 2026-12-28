import { createRouter, createWebHashHistory } from "vue-router";

import SearchPage from "./pages/SearchPage.vue";
import SettingsPage from "./pages/SettingsPage.vue";
import TodayPage from "./pages/TodayPage.vue";

export const router = createRouter({
  // GitHub Pages cannot rewrite URLs, so a reload only works with the route in the hash.
  history: createWebHashHistory(),
  routes: [
    { path: "/", component: TodayPage },
    { path: "/search", component: SearchPage },
    { path: "/settings", component: SettingsPage },
    { path: "/:unknown(.*)*", redirect: "/" },
  ],
});
