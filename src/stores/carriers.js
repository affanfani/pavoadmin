import axios from "axios";
import { defineStore } from "pinia";
import { useAuthStore } from "./authStore";
import { useToastStore } from "./toastStore";

export const useCarrierStore = defineStore("carriers", {
  state: () => ({
    carriers: [],
    isLoading: false,
  }),

  actions: {
    async fetchCarriers() {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      this.isLoading = true;

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/carriers`,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );

        if (response.status === 200) {
            // Ensure each carrier has an approved field, defaulting to 0 if not present
            this.carriers = response.data.carriers.map(carrier => ({
                ...carrier,
                approved: carrier.approved !== undefined ? carrier.approved : 0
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
    
    async updateCarrierApproval(carrierId, approved) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      
      // Convert to number (0 or 1) for database storage
      const approvedValue = approved ? 1 : 0;
      
      try {
        const response = await axios.put(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/carriers/${carrierId}`,
          { approved: approvedValue },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        
        if (response.status === 200) {
          // Update the carrier in the local state
          const index = this.carriers.findIndex(carrier => carrier.uid === carrierId);
          if (index !== -1) {
            this.carriers[index].approved = approvedValue;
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
    getCarriers: (state) => {
      return state.carriers;
    },
  },
});
