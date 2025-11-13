import axios from "axios";
import { defineStore } from "pinia";
import { useAuthStore } from "./authStore";
import { useToastStore } from "./toastStore";

export const useAgencyStore = defineStore("agency", {
  state: () => ({
    allAgencies: [],
    agencyDetails: null,
    isLoading: false,
  }),

  actions: {
    // Fetch All Agencies
    async fetchAllAgencies() {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      this.isLoading = true;

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/agencies`,
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );

        if (response.status === 200) {
          this.allAgencies = response.data;
        }
      } catch (error) {
        this.handleError(error);
      } finally {
        this.isLoading = false;
      }
    },

    // Fetch Agency Details by ID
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
          console.log("response.data.agency: ", response.data.agency)
        }
      } catch (error) {
        this.handleError(error);
      } finally {
        this.isLoading = false;
      }
    },

    // Update Agency Approval Status
    async updateAgencyApproval(agencyId, isApproved) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      try {
        const response = await axios.patch(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/agencies/${agencyId}`,
          { approved: isApproved },
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );

        if (response.status === 200) {
          // Update local agency state
          const updatedAgency = response.data.approved;
          this.agencyDetails = { ...this.agencyDetails, approved: updatedAgency };
          this.allAgencies = this.allAgencies.map((agency) =>
            agency.id === agencyId
              ? { ...agency, approved: updatedAgency }
              : agency
          );
        }
      } catch (error) {
        this.handleError(error);
      }
    },

    // Centralized Error Handling
    handleError(error) {
      const authStore = useAuthStore();
      const toastStore = useToastStore();

      if (error.response) {
        if (error.response.status === 401) {
          toastStore.showToastNotification(
            "Session Expired",
            "Your session has expired. Please sign in again."
          );
          authStore.signOutUser();
        } else {
          toastStore.showToastNotification(
            "Error",
            `Server error: ${error.response.status}`
          );
        }
      } else if (error.request) {
        toastStore.showToastNotification(
          "Network Error",
          "No response received from the server. Please check your network connection."
        );
      } else {
        toastStore.showToastNotification(
          "Error",
          "An unexpected error occurred. Please try again later."
        );
      }
    },
  },

  getters: {
    getAllAgencies(state) {
      return state.allAgencies;
    },
    getAgencyDetails(state) {
      return state.agencyDetails;
    },
  },
});
