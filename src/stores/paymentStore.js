import axios from "axios";
import { defineStore } from "pinia";
import { useAuthStore } from "./authStore";
import { useToastStore } from "./toastStore";

export const usePaymentStore = defineStore("payments", {
  state: () => ({
    paymentDetails: null,
    paymentData: null,
    customPaymentData: null,
    isLoading: false,
  }),

  actions: {
    getCommonStores() {
      const authStore = useAuthStore();
      const toastStore = useToastStore();
      return {
        authToken: authStore.getAuthToken,
        authStore,
        toastStore,
      };
    },

    handleApiError(
      error,
      toastStore,
      authStore,
      defaultMsg = "An unexpected error occurred"
    ) {
      if (error.response?.status === 401) {
        toastStore.showToastNotification(
          "Session Expired",
          "Your session has expired. Please sign in again."
        );
        authStore.signOutUser();
      } else {
        toastStore.showToastNotification("Error", error.message || defaultMsg);
      }
    },

    async getPayments(application_id) {
      const { authToken, authStore, toastStore } = this.getCommonStores();
      this.isLoading = true;

      try {
        const response = await axios.get(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/payments/${application_id}`,
          { headers: { Authorization: `Bearer ${authToken}` } }
        );

        if (response?.status === 200) {
          this.paymentDetails = response.data;
          this.paymentData = response.data.paymentData;
          this.customPaymentData = response.data.paymentData;
        }
      } catch (error) {
        this.handleApiError(error, toastStore, authStore);
      } finally {
        this.isLoading = false;
      }
    },

    async addPayment(application_id, paymentData) {
      const { authToken, authStore, toastStore } = this.getCommonStores();
      this.isLoading = true;

      try {
        const response = await axios.post(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/payments/${application_id}`,
          paymentData,
          { headers: { Authorization: `Bearer ${authToken}` } }
        );

        if (response?.status === 200) {
          toastStore.showToastNotification(
            "Payment Added",
            "Payment processed successfully."
          );
        }
      } catch (error) {
        this.handleApiError(error, toastStore, authStore);
      } finally {
        this.isLoading = false;
      }
    },

    async updatePayment(payment_id, paymentData) {
      const { authToken, authStore, toastStore } = this.getCommonStores();
      this.isLoading = true;

      try {
        const response = await axios.patch(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/payments/${payment_id}`,
          paymentData,
          { headers: { Authorization: `Bearer ${authToken}` } }
        );

        if (response.status === 200) {
          toastStore.showToastNotification(
            "Payment Updated",
            "Payment updated successfully."
          );
        }
      } catch (error) {
        this.handleApiError(error, toastStore, authStore);
      } finally {
        this.isLoading = false;
      }
    },

    async deletePayment(payment_id) {
      const { authToken, authStore, toastStore } = this.getCommonStores();
      this.isLoading = true;

      try {
        const response = await axios.delete(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/payments/${payment_id}`,
          { headers: { Authorization: `Bearer ${authToken}` } }
        );

        if (response?.status === 200) {

          toastStore.showToastNotification(
            "Payment Deleted",
            `Payment record deleted successfully (ID: ${payment_id})`
          );
        }
      } catch (error) {
        this.handleApiError(error, toastStore, authStore);
      } finally {
        this.isLoading = false;
      }
    },

    updatePaymentData(newData) {
      this.paymentData = { ...this.paymentData, ...newData };
    },

    updateCustomPaymentData(newData) {
      this.customPaymentData = { ...this.customPaymentData, ...newData };
    },
    // Get payments by application_id
    async getPaymentsByUid(application_uid) {
      const { authToken, authStore, toastStore } = this.getCommonStores();
      this.isLoading = true;
      
      try {
        const response = await axios.get(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/payments/details/${application_uid}`,
          { headers: { Authorization: `Bearer ${authToken}` } }
        );        

        if (response?.status === 200) {
          this.paymentDetails = response.data;
          this.paymentData = response.data.paymentData;
          this.customPaymentData = response.data.paymentData;

          const calculated = this.calculateAmountsData(
            response?.data.paymentData?.payment_details?.amounts_due,
            response?.data?.paymentData.status
          );
          this.updateCustomPaymentData(calculated);
          this.updatePaymentData(calculated);
        }
      } catch (error) {
        this.handleApiError(error, toastStore, authStore);
      } finally {
        this.isLoading = false;
      }
    },
  },

  getters: {
    getPaymentsDetails: (state) => state.paymentDetails,
    getApplicationPaymentData: (state) => state.paymentData,
    getApplicationCustomPaymentData: (state) => state.customPaymentData,
  },
});
