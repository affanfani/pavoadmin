import { defineStore } from "pinia";
import { useAuthStore } from "./authStore";
import router from "@/router";
import axios from "axios";

export const useSessionStore = defineStore("session", {
  state: () => ({
    authToken: null,
  }),

  actions: {
    // Get an auth Session token
    async getSessionToken(magicLinkToken, tokenType) {
      //Auth store const
      const authStore = useAuthStore();

      // Post to API to get Session token
      await axios
        .post(import.meta.env.VITE_PAVO_API_URL + "/api/v1/admin/gettoken", {
          token: magicLinkToken,
          tokenType: tokenType,
        })
        .then(async (res) => {
          if (res.status === 200) {
            this.authToken = res.data.sessionToken;

            await authStore.checkSessionAuth();
            router.push({ name: "dashboard" });
          }
        })
        .catch((e) => {
          console.log(e);
          authStore.signOutUser();
        });
      return;
    },
  },

  getters: {
    getAuthToken(state) {
      return state.authToken;
    },
  },

  persist: {
    storage: sessionStorage,
    key: "pavoSession",
  },
});
