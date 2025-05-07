import axios from "axios";
import { defineStore } from "pinia";
import { useAuthStore } from "./authStore";
import { useToastStore } from "./toastStore";

export const useWholesalersGAsStore = defineStore("wholesalersGAs", {
  state: () => ({
    wholesalersGAs: [],
    isLoading: false,
  }),

  actions: {
    async fetchWholesalersGAs() {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const toastStore = useToastStore();

      this.isLoading = true;

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/intermediaries`,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );

        if (response.status === 200) {
          this.wholesalersGAs = response.data.intermediaries;
        }
      } catch (error) {
        if (e.response && e.response.status === 401) {
          toastStore.showToastNotification(
            "Session Expired",
            "Your session has expired. Please sign in again."
          );
          authStore.signOutUser();
        }
      } finally {
        this.isLoading = false;
      }
    },

    // create wholesalers/GA
    async createWholesalersGA(wholesalersGA) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const toastStore = useToastStore();

      try {
        const response = await axios.post(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/intermediaries`,
          wholesalersGA,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );

        if (response.status === 200) {
          toastStore.showToastNotification(
            "Wholesalers/GA Added",
            "Wholesalers/GA created successfully."
          );
        }
      } catch (e) {
        if (e.response && e.response.status === 401) {
          toastStore.showToastNotification(
            "Session Expired",
            "Your session has expired. Please sign in again."
          );
        } else {
          toastStore.showToastNotification(
            "Error",
            e?.response?.data?.detail || "An unexpected error occurred.",
            "error"
          );
        }
      }
    },
  },
  getters: {
    getWholesalersGAs: (state) => {
      return state.wholesalersGAs;
    },
  },
});
