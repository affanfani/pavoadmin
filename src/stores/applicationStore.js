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
    paymentData: null,
    customPaymentData: null,
    applicationNotes: null, 
    applicationDisbursements: null,
    isDisbursementsLoading: false,
    isNotesLoading: false,

    applicationSchema: {
      agencyUid: "",
      type: "Commercial",
      insured: {},
      policies: [],
    },
  }),

  actions: {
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
          this.paymentData = response.data.payments.paymentData;
          this.customPaymentData = response.data.payments.paymentData;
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
    async voidApplication(uid) {
      console.log("Application Store Void Application");
      console.log(uid);
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.isLoading = true;

      try {
        const response = await axios.patch(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/applications/status/void/${uid}`,
          {},
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        if (response.status === 200) {
          console.log("Application Store Void Application Response");
          console.log(response);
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
    async updateApplicationStatus(application_uid, applicationStatus) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.isLoading = true;

      try {
        const response = await axios.patch(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/applications/status/update/${application_uid}`,
          {application_uid: application_uid, status: applicationStatus},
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

    async saveFile(id, file) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const toastStore = useToastStore();
      let isLoading = true;

      const fileData = new FormData();
      fileData.append("file", file);
      fileData.append("application_id", id);
      console.log("filedata", id);

      try {
        const res = await axios.post(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/applications/files`,
          fileData,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );

        if (res.status === 200) {
          const uploadedFile = res.data;
          
          // Update local files array
          this.applicationDetails.file.push({
            name: uploadedFile.name,
            fileType: uploadedFile.type,
            createdAt: uploadedFile.createdAt,
            url: uploadedFile.url,
            id: uploadedFile.id,
            isEditable: true,
          });
          
          toastStore.showToastNotification(
            "Success",
            "File type updated successfully"
          );
          return uploadedFile.name;
        }
      } catch (e) {
        console.error("Upload failed", e.response?.data || e.message);
      } finally {
        isLoading = false;
      }
    },

    async getFileIdByName(applicationUid, fileName) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      
      try {
        // Get all files for the application
        const response = await axios.get(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/applications/${applicationUid}/files`,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        
        if (response.status === 200) {
          // Find the file with the matching name
          const file = response.data.files.find(f => f.name === fileName);
          
          if (file) {
            return file.id;
          }
        }
        
        return null;
      } catch (e) {
        console.error("Error getting file ID:", e);
        return null;
      }
    },
    
    async updateFileType(applicationUid, fileName, newFileType) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const toastStore = useToastStore();
      
      if (!fileName) {
        console.error("File name is undefined");
        toastStore.showToastNotification(
          "Error",
          "Cannot update file type: File name is missing",
          "error"
        );
        return;
      }
      
      try {
        // Log the request details for debugging
        console.log("Updating file type:", { applicationUid, fileName, newFileType });
        
        // Get the file ID from the name
        const fileId = await this.getFileIdByName(applicationUid, fileName);
        
        if (!fileId) {
          console.error("File ID not found for file name:", fileName);
          toastStore.showToastNotification(
            "Error",
            "Cannot update file type: File ID not found",
            "error"
          );
          return;
        }
        
        console.log("Found file ID:", fileId);
        
        // Make a request to update the file type using the file ID
        const response = await axios.patch(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/applications/files/${fileId}`,
          { file_type: newFileType },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );

        if (response.status === 200) {
          // Update the file type in the local state
          const fileIndex = this.applicationDetails.file.findIndex(
            (file) => file.name === fileName
          );
          
          if (fileIndex !== -1) {
            // Update the file type
            this.applicationDetails.file[fileIndex].fileType = newFileType;
          }
          
          toastStore.showToastNotification(
            "Success",
            "File type updated successfully"
          );
          
          return response;
        }
      } catch (e) {
        console.error("Error updating file type:", e);
        if (e.response && e.response.status === 401) {
          toastStore.showToastNotification(
            "Session Expired",
            "Your session has expired. Please sign in again."
          );
          authStore.signOutUser();
        } else {
          toastStore.showToastNotification(
            "Error",
            e.response?.data?.detail || "Failed to update file type",
            "error"
          );
        }
        throw e;
      }
    },
    async getNotes(appUid) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      
      this.isNotesLoading = true;
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/admin/applications/" + appUid + "/notes",
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationNotes = res.data.notes?.notes || [];
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      this.isNotesLoading = false;
      return;
    },
  
    async saveNote(appUid, noteText) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
  
      this.isNotesLoading = true;
      
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/admin/applications/notes",
          {
            application_uid: appUid,
            text: noteText,
            is_admin: true
          },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Note Added",
              "Your note has been saved successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      this.isNotesLoading = false;
      return;
    },
  
    async deleteNote(noteID) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
  
      this.isNotesLoading = true;
      
      await axios
        .delete(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/admin/applications/notes/" + noteID,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Note Deleted",
              "Your note has been deleted successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      this.isNotesLoading = false;
      return;
    },


  // disbursements related
    async getDisbursements(appUid) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      
      this.isDisbursementsLoading = true;
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/admin/applications/" + appUid + "/disbursement",
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationDisbursements = res.data.disbursement  || [];
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      this.isDisbursementsLoading = false;
      return;
    },
  
    async saveDisbursements(applicationId, newDisbursement) {      
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
    
      this.isDisbursementsLoading = true;
    
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/admin/applications/disbursement",
          {
            application_uid: applicationId,
            amount: newDisbursement.amount,
            fees: newDisbursement.fees,
            pay_to: newDisbursement.pay_to,
            payment_sent_on: newDisbursement.payment_sent_on,
            policyUid: newDisbursement.policyUid,
            notes: newDisbursement.notes,
            ...(newDisbursement.endorsementUid && { endorsementUid: newDisbursement.endorsementUid })
          },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200 || res.status === 204) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Disbursement Added",
              "Your disbursement has been saved successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
    
      this.isDisbursementsLoading = false;
    },
    
    async updateDisbursement(appUid, disbursementId, updatedDisbursement) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
    
      this.isDisbursementsLoading = true;
    
      await axios
        .put(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/applications/disbursement/${disbursementId}`,
          {
            application_uid: appUid,
            amount: updatedDisbursement.amount,
            fees: updatedDisbursement.fees,
            pay_to: updatedDisbursement.pay_to,
            payment_sent_on: updatedDisbursement.payment_sent_on,
            policyUid: updatedDisbursement.policyUid,
            notes: updatedDisbursement.notes,
            ...(updatedDisbursement.endorsementUid && { endorsementUid: updatedDisbursement.endorsementUid }),
          },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200 || res.status === 204) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Disbursement Updated",
              "Your disbursement has been updated successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
    
      this.isDisbursementsLoading = false;
    },
  
    async deleteDisbursements(disbursementID) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
  
      this.isDisbursementsLoading = true;
      
      await axios
        .delete(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/admin/applications/disbursement/" + disbursementID,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Note Deleted",
              "Your note has been deleted successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      this.isDisbursementsLoading = false;
      return;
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

    async createEndorsement(application_id, endorsementData) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const toastStore = useToastStore();

      this.isLoading = true;

      try {
        const response = await axios.post(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/admin/applications/${application_id}/endorsement`,
          endorsementData,
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );

        if (response.status === 200 || response.status === 201) {
          toastStore.showToastNotification(
            "Endorsement Created",
            "The endorsement was created successfully.",
            "success"
          );
          return response.data;
        }
      } catch (e) {
        if (e.response?.status === 401) {
          toastStore.showToastNotification(
            "Session Expired",
            "Your session has expired. Please sign in again.",
            "error"
          );
          authStore.signOutUser();
        } else {
          toastStore.showToastNotification(
            "Endorsement Error",
            e?.response?.data?.detail || "An unexpected error occurred.",
            "error"
          );
        }
      } finally {
        this.isLoading = false;
      }
    },
    // Gets the details of an application by application_uid
    async fetchApplicationDetailsByUid(application_uid) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      this.isLoading = true;

      try {
        const response = await axios.get(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v1/admin/applications/details/${application_uid}`,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        if (response.status === 200) {
          this.applicationDetails = response.data;
          this.paymentData = response.data.payments.paymentData;
          this.customPaymentData = response.data.payments.paymentData;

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
    
    updatePaymentData(newData) {
      // Assuming paymentData is an object and you want to merge newData into it
      if (!this.paymentData) {
        this.paymentData = {};
      }

      this.paymentData = { ...this.paymentData, ...newData };
    },
    updateCustomPaymentData(newData) {
      // Assuming customPaymentData is an object and you want to merge newData into it
      if (!this.customPaymentData) {
        this.customPaymentData = {};
      }

      this.customPaymentData = { ...this.customPaymentData, ...newData };
    },

    async refreshQuote(quoteUid, quoteId) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      let isLoading = true;
      const bodyData = {"quote_id": quoteId};

      try {
        const res = await axios.post(
          `${
            import.meta.env.VITE_PAVO_API_URL
          }/api/v2/admin/applications/${quoteUid}/refresh-quote`,
          bodyData,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );

        if (res.status === 200) {
          return res;
        }
      } catch (e) {
        console.error("Upload failed", e.response?.data || e.message);
      } finally {
        isLoading = false;
      }
    },
    // Replace an File in application File by fileId
    async replaceApplicationFile(fileId, application_uid, original_url, file_category, file) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const toastStore = useToastStore();

      this.isLoading = true;
      
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("file_id", fileId);
        formData.append("application_uid", application_uid);
        formData.append("filename", file.name); 
        formData.append("content_type", file.type); 
        formData.append("file_category", file_category); 
        formData.append("original_url", original_url);     
             
        await axios.post(`${import.meta.env.VITE_PAVO_API_URL}/api/v2/admin/application-files/replace-file`,
          formData,          
          {
            headers: { 
              Authorization: `Bearer ${authToken}`,
              "Content-Type": "multipart/form-data"
            },
          }
        );
        toastStore.showToastNotification(
            "File Replaced",
            "The file was replaced successfully.",
            "success"
          );        
      } catch (e) {
        if (e.response?.status === 401) {
          toastStore.showToastNotification(
            "Session Expired",
            "Your session has expired. Please sign in again.",
            "error"
          );
          authStore.signOutUser();
        } else {
          toastStore.showToastNotification(
            "File Error",
            e?.response?.data?.detail || "An unexpected error occurred.",
            "error"
          );
        }
      } finally {
        this.isLoading = false;
      }
    },
    // Delete an application File by file id
    async deleteApplicationFile(fileId) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const toastStore = useToastStore();

      this.isLoading = true;

      try {
        const response = await axios.delete(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v2/admin/application-files/${fileId}`,
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );

        if (response.status === 200 || response.status === 201) {
          toastStore.showToastNotification(
            "File Deleted",
            "The file was deleted successfully.",
            "success"
          );
          return response.data;
        }
      } catch (e) {
        if (e.response?.status === 401) {
          toastStore.showToastNotification(
            "Session Expired",
            "Your session has expired. Please sign in again.",
            "error"
          );
          authStore.signOutUser();
        } else {
          toastStore.showToastNotification(
            "File Error",
            e?.response?.data?.detail || "An unexpected error occurred.",
            "error"
          );
        }
      } finally {
        this.isLoading = false;
      }
    },
    //Get S3 uploads file by applicationUid
    async getS3Uploads(applicationUid) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      this.isLoading = true;
      
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v2/admin/s3-uploads/${applicationUid}`,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        if (response.status === 200) {
          this.s3UploadsDetails = response.data;
          return response.data;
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
    },    // Update Application
    async updateApplication(applicationUid, payload) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;      

      // Start the loader
      let isLoading = true;

      await axios
        .put(
          import.meta.env.VITE_PAVO_API_URL +
            `/api/v2/admin/applications/${applicationUid}`,
            payload,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationDetailsData = res.data;
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Application Updated",
              "Your application has been updated successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);

          if (e.response && e.response.status === 400 && e.response.data.detail) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Error",
              e.response.data.detail || "An error occurred. Please try again."
            );
          } else {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Error",
              "An unexpected error occurred. Please try again."
            );
          }
        });
      // Stop the loader
      isLoading = false;
      return;
    },

    async requoteApplicationforProvider(applicationData, firstlink_provider) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      let isLoading = true;

      if (firstlink_provider === "first_insurance"){
        firstlink_provider = true
      } else{
        firstlink_provider = false
      }

      try {
        const url = `${import.meta.env.VITE_PAVO_API_URL}/api/v2/admin/applications/requote`;
        const payload = { ...applicationData, firstlink_provider };
        console.log(payload, "payload nuevo")

        const res = await axios.post(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v2/admin/applications/requote`,
          payload,
          {
            headers: { Authorization: "Bearer " + authToken },
          }
        );
        if (res.status === 200) {  
          return res;
        }
      } catch (e) {
        console.error("Requoete application fail", e.response?.data || e.message);
      } finally {
        isLoading = false;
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
    },
    getApplicationPaymentData(state) {
      return state.paymentData;
    },
    getApplicationCustomPaymentData(state) {
      return state.customPaymentData;
    },
    getApplicationNotes(state) {
      return state.applicationNotes;
    },
    
    getIsLoadingNotes(state) {
      return state.isNotesLoading;
    },
    getCurrentApplicationData(state) {
      return state.applicationSchema;
    },
  },
});
