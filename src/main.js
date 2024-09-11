import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "./App.vue";
import router from "./router";

import CoreuiVue from "@coreui/vue";
import CIcon from "@coreui/icons-vue";
import { iconsSet as icons } from "@/assets/icons";
import DocsExample from "@/components/DocsExample";
import PrimeVue from "primevue/config";
import ToastService from "primevue/toastservice";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap";

// Css Assets
import "./assets/css/main.css";

import piniaPluginPersistedstate from "pinia-plugin-persistedstate";

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

const app = createApp(App);
app.use(pinia);
app.use(router);
app.use(CoreuiVue);
app.use(ToastService);
app.use(PrimeVue, {
    theme: {
      options: {
        darkModeSelector: "false",
      },
    },
  });
app.provide("icons", icons);
app.component("CIcon", CIcon);
app.component("DocsExample", DocsExample);

app.mount("#app");
