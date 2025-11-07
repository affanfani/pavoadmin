import axios from "axios";
import { defineStore } from "pinia";
import { useAuthStore } from "./authStore";
import { useToastStore } from "./toastStore";

export const useAgencyDetailsStore = defineStore("agencyDetails", {
  state: () => ({
    agencyDetails: null,
    isLoading: false,
  }),

  actions: {
    async fetchAgencyDetails(id) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      this.isLoading = true;
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/agencies/${id}`,
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );

        if (response.status === 200) {
          this.agencyDetails = response.data.agency;
        } else {
          // Handle non-200 status codes if necessary
          console.warn(`Unexpected status code: ${response.status}`);
        }
      } catch (error) {
        const toastStore = useToastStore();
        if (error.response) {
          if (error.response.status === 401) {
            toastStore.showToastNotification(
              "Session Expired",
              "Your session has expired. Please sign in again."
            );
            authStore.signOutUser();
          } else {
            // Handle other server-side errors
            toastStore.showToastNotification(
              "Error Fetching Data",
              `Server error: ${error.response.status}`
            );
          }
        } else if (error.request) {
          // Handle network errors
          toastStore.showToastNotification(
            "Network Error",
            "No response received from the server. Please check your network connection."
          );
        } else {
          // Handle any other errors
          toastStore.showToastNotification(
            "Error Fetching Data",
            "An unexpected error occurred. Please try again later."
          );
        }
      } finally {
        this.isLoading = false;
      }
    },

    // Update Details
    async updateAgencyDetails(id, params) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const toastStore = useToastStore();

      this.isLoading = true;

      try {
        const response = await axios.putt(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/details/${id}`,
          params,
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );

        if (response.status === 200) {
          this.agencyDetail = response.data;
          toastStore.showToastNotification("Agency updated successfully");
          return response.data;
        } else {
          // Handle non-200 status codes if necessary
          console.warn(`Unexpected status code: ${response.status}`);
          toastStore.showToastNotification(
            "Unexpected Response",
            `Status code: ${response.status}`
          );
        }
      } catch (error) {        
        if (error.response) {
          if (error.response.status === 401) {
            toastStore.showToastNotification(
              "Session Expired",
              "Your session has expired. Please sign in again."
            );
            authStore.signOutUser();
          } else {
            // Handle other server-side errors
            toastStore.showToastNotification(
              "Error Updating Data",
              `Server error: ${error.response.status}`
            );
          }
        } else if (error.request) {
          // Handle network errors
          toastStore.showToastNotification(
            "Network Error",
            "No response received from the server. Please check your network connection."
          );
        } else {
          // Handle any other errors
          toastStore.showToastNotification(
            "Error Fetching Data",
            "An unexpected error occurred. Please try again later."
          );
        }
      } finally {
        this.isLoading = false;
      }
    },
  },

  getters: {
    getAgencyDetails(state) {
      return state.agencyDetails;
    },
  },
});
