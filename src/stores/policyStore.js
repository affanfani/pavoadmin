import axios from "axios";
import { defineStore } from "pinia";
import { useAuthStore } from "./authStore";
import { useToastStore } from "./toastStore";

export const usePolicyStore = defineStore("policy", {
  actions: {

    async updatePolicies(newData) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const toastStore = useToastStore();

      try {
        const response = await axios.patch(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/policy/${newData.policyUid}`,
          newData,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        if (response.status === 200) {
        
          return response;
        }
      } catch (e) {
        if (e.response && e.response.status === 401) {
          
          toastStore.showToastNotification(
            "Session Expired",
            "Your session has expired. Please sign in again."
          );
          authStore.signOutUser();
        }
      } 
    },



  },


});
