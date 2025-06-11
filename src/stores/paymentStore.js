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

    calculateAmountsData(data, status) {
      // Calculate amounts data
      let amountsData = {
        totalAmount: {
          amount: 0,
          ccFee: 0,
          achFee: 0,
        },
        monthlyAmount: {
          amount: 0,
          ccFee: 0,
          achFee: 0,
        },
        lateAmount: {
          amount: 0,
          ccFee: 0,
          achFee: 0,
        },
        monthlyDownAmount: {
          amount: 0,
          ccFee: 0,
          achFee: 0,
        },
        downAmount: {
          amount: 0,
          ccFee: 0,
          achFee: 0,
        },
        monthlyDueDate: null,
      };

      // Iterate through the amount dues
      for (let i = 0; i < data.length; i++) {
        if (data[i].type === "late_payment") {
          amountsData.lateAmount.amount = data[i].amount;
          amountsData.lateAmount.ccFee = data[i].fees.creditCardPayerFee;
          amountsData.lateAmount.achFee = data[i].fees.achPayerFee;
        }
        if (data[i].type === "down_payment") {
          amountsData.downAmount.amount = data[i].amount;
          amountsData.downAmount.ccFee = data[i].fees.creditCardPayerFee;
          amountsData.downAmount.achFee = data[i].fees.achPayerFee;
        }
        if (data[i].type === "monthly_payment") {
          amountsData.monthlyAmount.amount += data[i].amount;
          amountsData.monthlyAmount.ccFee += data[i].fees.creditCardPayerFee;
          amountsData.monthlyAmount.achFee += data[i].fees.achPayerFee;
          amountsData.monthlyDueDate = data[i].due_date;
        }
        if (status === "quoteAccepted") {
          amountsData.totalAmount.amount = amountsData.downAmount.amount;
          amountsData.totalAmount.ccFee = amountsData.downAmount.ccFee;
          amountsData.totalAmount.achFee = amountsData.downAmount.achFee;
        } else {
          amountsData.totalAmount.amount += data[i].amount;
          amountsData.totalAmount.ccFee += data[i].fees.creditCardPayerFee;
          amountsData.totalAmount.achFee += data[i].fees.achPayerFee;
        }
      }

      if (
        amountsData.downAmount.amount > 0 &&
        amountsData.monthlyAmount.amount > 0
      ) {
        amountsData.monthlyDownAmount.amount =
          amountsData.downAmount.amount + amountsData.monthlyAmount.amount;
        amountsData.monthlyDownAmount.ccFee =
          amountsData.downAmount.ccFee + amountsData.monthlyAmount.ccFee;
        amountsData.monthlyDownAmount.achFee =
          amountsData.downAmount.achFee + amountsData.monthlyAmount.achFee;
      }

      return amountsData;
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
