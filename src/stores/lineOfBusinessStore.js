import { defineStore } from 'pinia';
import axios from 'axios';
import { useAuthStore } from "./authStore";

export const useLineOfBusinessStore = defineStore("lineOfBusiness", {
  state: () => ({
    lobs: [],
    error: null, 
  }),

  actions: {
    async fetchLobs() {
      try {
        const authStore = useAuthStore();
        const authToken = authStore.getAuthToken;

        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/lob`,
          {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
          }
        );

        this.lobs = response.data;
      } catch (error) {
        console.error("Error fetching LOBs:", error);
        this.lobs = [];
        this.error = error.response?.data?.message || error.message;
      }
    }
  },

  getters: {
    getLobs(state) {
      return state.lobs;
    }
  },
});
