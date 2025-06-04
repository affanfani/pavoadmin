import { createApp } from 'vue'
import { createPinia } from 'pinia'
import I18NextVue from 'i18next-vue'

import App from './App.vue'
import router from './router'
import i18next from './i18n.js'

import CoreuiVue from '@coreui/vue-pro'
import CIcon from '@coreui/icons-vue'
import { iconsSet as icons } from '@/assets/icons'
import DocsExample from '@/components/DocsExample'

// import "bootstrap/dist/css/bootstrap.min.css";
// import "bootstrap-icons/font/bootstrap-icons.css";
// import "bootstrap";

// Css Assets
import "./assets/css/main.css";
import "vue-multiselect/dist/vue-multiselect.min.css";

import piniaPluginPersistedstate from "pinia-plugin-persistedstate";


const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

const app = createApp(App);
app.use(I18NextVue, { i18next })
app.use(pinia);
app.use(router);
app.use(CoreuiVue);

import { useAuthStore } from "@/stores/authStore";
const authStore = useAuthStore();
authStore.initAuthStore();

app.provide("icons", icons);
app.component("CIcon", CIcon);
app.component("DocsExample", DocsExample);

switch (import.meta.env.VITE_PAVO_API_URL) {
    case "http://127.0.0.1:8000":
      document.title = "Admin Dashboard | Pavo Insurance - LOCAL";
      break;
    case "https://stg.portal.api.pavoinsure.com":
      document.title = "Admin Dashboard | Pavo Insurance - STAGING";
      break;
    case "https://sub2.portal.api.pavoinsure.com":
      document.title = "Admin Dashboard | Pavo Insurance - SUB2";
      break;
    default:
      document.title = "Admin Dashboard | Pavo Insurance";
  }

app.mount("#app");
