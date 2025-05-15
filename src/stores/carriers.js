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
            this.carriers = response.data.carriers;
        }
      } catch (error) {
        if (e.response && e.response.status === 401) {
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

    // api for create new carrier
    async createCarrier(carrier_data) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const toastStore = useToastStore();

      this.isLoading = true;

      try {
        const response = await axios.post(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/carriers`,
          carrier_data,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );

        if (response.status === 200) {
          toastStore.showToastNotification(
            "Carrier Added",
            "new Carrier has been created successfully."
          );
        }
      } catch (e) {
        if (e.response && e.response.status === 401) {
          toastStore.showToastNotification(
            "Session Expired",
            "Your session has expired. Please sign in again."
          );
          authStore.signOutUser();
        } else {
          toastStore.showToastNotification(
            "Error",
            e?.response?.data?.detail || "An unexpected error occurred.",
            "error"
          );
        }
      } finally {
        this.isLoading = false;
      }
    },
  },
  async updateCarrierApproval(carrierUid, approved) {
    const authStore = useAuthStore();
    const authToken = authStore.getAuthToken;

      try {
        const response = await axios.put(
          url,
          { approved },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );

        if (response.status === 200) {          
          return response.data;
        }
      } catch (error) {
        const toastStore = useToastStore();
        if (error.response && error.response.status === 401) {
          toastStore.showToastNotification(
            "Session Expired",
            "Your session has expired. Please sign in again."
          );
          authStore.signOutUser();
        } else {
          toastStore.showToastNotification(
            "Error",
            "There was an error updating the carrier approval."
          );
        }
        throw error;
      }  
    },
  },
  async updateCarrierApproval(carrierUid, approved) {
    const authStore = useAuthStore();
    const authToken = authStore.getAuthToken;

    try {
      const response = await axios.put(
        `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/carrier/${carrierUid}/approval`,
        { approved },
        {
          headers: {
            Authorization: "Bearer " + authToken,
          },
        }
      );

      if (response.status === 200) {          
        return response.data;
      }
    } catch (error) {
      const toastStore = useToastStore();
      if (error.response && error.response.status === 401) {
        toastStore.showToastNotification(
          "Session Expired",
          "Your session has expired. Please sign in again."
        );
        authStore.signOutUser();
      } else {
        toastStore.showToastNotification(
          "Error",
          "There was an error updating the carrier approval."
        );
      }
      throw error;
    }  
  },
  getters: {
    getCarriers: (state) => {
      return state.carriers;
    },
  },
});
