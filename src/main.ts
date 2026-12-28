import { createApp } from "vue";

import "./style.css";
import App from "./App.vue";
import { useAuth } from "./composables/useAuth";

void useAuth().init();
createApp(App).mount("#app");
