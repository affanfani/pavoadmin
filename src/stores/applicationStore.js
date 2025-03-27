import axios from "axios";
import { defineStore } from "pinia";
import { useAuthStore } from "./authStore";
import { useToastStore } from "./toastStore";

export const useApplicationStore = defineStore("application", {
  state: () => ({
    allApplications: [],
    applicationDetails: null,
    isLoading: false,
    quoteStatus: null,
    activateApplication: null,
    voidApplication: null,
  }),

  actions: {
    // Fetch Agency Details
    async fetchApplication() {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      this.isLoading = true;

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/applications`,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );

        if (response.status === 200) {
          this.allApplications = response.data.applications;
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
    async fetchApplicationDetails(id) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      this.isLoading = true;

      try {
        const response = await axios.get(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/applications/${id}`,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        if (response.status === 200) {
          this.applicationDetails = response.data;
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

    async activateApplication(id, accountNumber) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      this.isLoading = true;

      try {
        const response = await axios.patch(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/applications/status/${id}`,
          { AccountNumber: accountNumber },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        if (response.status === 200) {
          // this.activateApplication = "activated";
          
          // this.applicationDetails.applicationStatus = "activated";

      this.applicationDetails.applicationStatus = response.data.applicationStatus;
    
          return response;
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

    async updateQuoteStatus(id, uid, status) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      this.isLoading = true;

      try {
        const response = await axios.patch(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/applications/${id}/quote/status/${uid}`,
          { status: status },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        if (response.status === 200) {
          this.quoteStatus = response.data;

          // Update the local state immediately
          const applicationIndex = this.allApplications.findIndex(
            (app) => app.id === id
          );
          if (applicationIndex !== -1) {
            const quoteIndex = this.allApplications[
              applicationIndex
            ].quotes.findIndex((quote) => quote.quoteUid === uid);
            if (quoteIndex !== -1) {
              this.allApplications[applicationIndex].quotes[quoteIndex].status =
                status;
            }
          }
          return response;
        }
      } catch (e) {
        if (e.response && e.response.status === 401) {
          const toastStore = useToastStore();
          toastStore.showToastNotification(
            "Session Expired",
            "Your session has expired. Please sign in again."
          );
          authStore.signOutUser();
        } else if (e.response && e.response.status === 400) {
          const toastStore = useToastStore();
          toastStore.showToastNotification(
            "Quote Status Update Error",
            e.response.data.detail
          );
        }
      } finally {
        this.isLoading = false;
      }
    },
    async voidApplication(id) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.isLoading = true;

      try {
        const response = await axios.patch(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/applications/status/void/${id}`,
          {},
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        if (response.status === 200) {
          this.voidApplication = "voided";
    
          this.applicationDetails.applicationStatus = "voided";
          return response;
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
    async updateApplicationStatus(id, applicationStatus) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.isLoading = true;

      try {
        const response = await axios.patch(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/applications/status/update/${id}`,
          {application_id: id, status: applicationStatus},
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        if (response.status === 200) {
          this.applicationDetails.applicationStatus = applicationStatus;
          return response;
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

    async updateApplicationInsuredInfo() {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const toastStore = useToastStore();
      this.isLoading = true;

      const insuredInfo = {
        name: this.applicationDetails.insured.name,
        dba: this.applicationDetails.insured.dba || null,
        addresses: {
          business: {
            address_uid: this.applicationDetails.insured.businessAddress.address1 || null,
            address1: this.applicationDetails.insured.businessAddress.address1,
            address2: this.applicationDetails.insured.businessAddress.address2 || null,
            city: this.applicationDetails.insured.businessAddress.city,
            state: this.applicationDetails.insured.businessAddress.state,
            zip: this.applicationDetails.insured.businessAddress.zip,
          }
        },
        contact: {
          contact_uid: this.applicationDetails.insured.contactUid,
          name: this.applicationDetails.insured.contactName,
          email: this.applicationDetails.insured.contactEmail,
          phone: this.applicationDetails.insured.contactPhone,
          fax: this.applicationDetails.insured.contactFax || null,
      }
        
      };


      try {
        const response = await axios.patch(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/applications/details/${this.applicationDetails.insuredUid}`,
          insuredInfo,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        if (response.status === 200) {
          console.log(response)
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
      } finally {
        this.isLoading = false;
      }
    },




  },

  getters: {
    getAllApplications(state) {
      return state.allApplications;
    },
    getApplicationDetails(state) {
      return state.applicationDetails;
    },
    getQuoteStatus(state) {
      return state.quoteStatus;
    },
    getVoidApplication(state) {
      return state.voidApplication;
    },
    getActivateApplication(state){
      return state.activateApplication;
    }
  },
});
