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
          // Ensure each intermediary has an approved field, defaulting to 0 if not present
          this.wholesalersGAs = response.data.intermediaries.map(intermediary => ({
            ...intermediary,
            approved: intermediary.approved !== undefined ? intermediary.approved : 0
          }));
        }
      } catch (error) {
        if (error.response && error.response.status === 401) {
          const toastStore = useToastStore();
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
    
    async updateIntermediaryApproval(intermediaryId, approved) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      
      // Convert to number (0 or 1) for database storage
      const approvedValue = approved ? 1 : 0;
      
      try {
        const response = await axios.put(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/intermediaries/${intermediaryId}`,
          { approved: approvedValue },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        
        if (response.status === 200) {
          // Update the intermediary in the local state
          const index = this.wholesalersGAs.findIndex(intermediary => intermediary.uid === intermediaryId);
          if (index !== -1) {
            this.wholesalersGAs[index].approved = approvedValue;
          }
        }
        
        return response;
      } catch (error) {
        if (error.response && error.response.status === 401) {
          const toastStore = useToastStore();
          toastStore.showToastNotification(
            "Session Expired",
            "Your session has expired. Please sign in again."
          );
          authStore.signOutUser();
        }
        throw error;
      }
    },
  },
  getters: {
    getWholesalersGAs: (state) => {
      return state.wholesalersGAs;
    },
  },
});
