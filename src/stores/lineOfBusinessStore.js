import { defineStore } from "pinia";
import axios from "axios";
import { useAuthStore } from "./authStore";

export const useLineOfBusinessStore = defineStore("lineOfBusiness", {
  state: () => ({
    lobs: [],
    error: null,
  }),

  actions: {
    fetchLobs() {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      axios
        .get(import.meta.env.VITE_PAVO_API_URL + "/api/v1/admin/lob", {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        })
        .then((response) => {
          this.lobs = response.data;
        })
        .catch((error) => {
          this.lobs = [];
          this.error = error.message;
        });
    },
  },

  getters: {
    getLobs(state) {
      return state.lobs;
    },
  },
});
