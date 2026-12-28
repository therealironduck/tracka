import { createApp } from "vue";

import "./style.css";
import App from "./App.vue";
import { useAuth } from "./composables/useAuth";
import { router } from "./router";

// The router rewrites the URL as soon as it is installed, so Supabase has to read the result of
// Google's redirect from it first.
void useAuth()
  .init()
  .finally(() => createApp(App).use(router).mount("#app"));
