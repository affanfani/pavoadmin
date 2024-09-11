import axios from "axios";
import { defineStore } from "pinia";
import { useAuthStore } from "./authStore";
import { useToastStore } from "./toastStore";

export const useAgencyStore = defineStore("agency", {
  state: () => ({
    Allagencies: [],
    isLoading: false,
  }),

  actions: {
    // Fetch Agency Details
    async fetchAgency() {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      this.isLoading = true;

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/agencies/admin/agencies`,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );

        if (response.status === 200) {
          this.Allagencies = response.data;
        }
      } catch (e) {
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

    // Update Agency Approval Status
    async updateAgencyApproval(agencyId, isApproved) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      try {
        const response = await axios.patch(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/agencies/admin/agencies/${agencyId}`,
          { approved: isApproved },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );

        if (response.status === 200) {
          // Update local agency state
          const updatedAgency = response.data.approved;
          this.Allagencies = this.Allagencies.map((agency) =>
            agency.id === agencyId
              ? { ...agency, approved: updatedAgency }
              : agency
          );
        }
      } catch (e) {
        if (e.response && e.response.status === 401) {
          const toastStore = useToastStore();
          toastStore.showToastNotification(
            "Session Expired",
            "Your session has expired. Please sign in again."
          );
          authStore.signOutUser();
        } else {
          const toastStore = useToastStore();
          toastStore.showToastNotification(
            "Error",
            "An error occurred while updating the agency approval status."
          );
        }
      }
    },
  },

  getters: {
    getAllagencies(state) {
      return state.Allagencies;
    },
  },
});
