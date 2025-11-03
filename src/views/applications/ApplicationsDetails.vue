<script setup>
import { useRoute } from "vue-router";
import { ref, onBeforeMount, computed } from "vue";
import { useApplicationStore } from "../../stores/applicationStore";
import { usePaymentStore } from "../../stores/paymentStore";
import { useToastStore } from "../../stores/toastStore";
import { useLineOfBusinessStore } from "../../stores/lineOfBusinessStore";
import Policies from "../../components/Applications/Policies.vue";
import Endorsements from "../../components/Applications/Endorsements.vue";
import Quotes from "../../components/Applications/Quote.vue";
import Payments from "../../components/Applications/Payments.vue";
import Notes from "../../components/Applications/Notes.vue"
import Disbursements from "../../components/Applications/Disbursements.vue";
import MainLoader from "../../components/Loader/MainLoader.vue";
import GenericLoader from "../../components/Loader/GenericLoader.vue";
import Files from "../../components/Applications/Files.vue";
import * as yup from 'yup';
import ConfirmationPopup from "../../components/popup/ConfirmationPopup.vue";
import ActivatePopup from "../../components/popup/ActivatePopup.vue";
import UpdateStatusPopup from "../../components/popup/UpdateStatusPopup.vue";
import Multiselect from 'vue-multiselect'


const applicationStore = useApplicationStore();
const paymentStore = usePaymentStore()
const lobStore = useLineOfBusinessStore()
const route = useRoute();
const toastStore = useToastStore();
const id = route.params.id;
const application_uid = route.params.application_uid;
const isLoading = ref(true);
const updateLoading = ref(false)
const tabPaneActiveKey = ref(1);
const isPopupVisible = ref(false);
const showActivatePopup = ref(false);
const showUpdateStatusPop = ref(false)
const isEditing = ref(false);
const editedData = ref({
  name: "",
  businessAddress: "",
  phone: "",
  email: "",
});

const policy = ref({
  intermediary: null,
});

const applicationId = computed(() => applicationStore.applicationDetails.id);

onBeforeMount(async () => {
  try {
    isLoading.value = true;
    await applicationStore.fetchApplicationDetailsByUid(application_uid); 
    await lobStore.fetchLobs();
    await paymentStore.getPayments(applicationId.value);
  } catch (error) {
    const toastStore = useToastStore();
    toastStore.showToastNotification(
      "Error fetching application details:",
      error
    );
  } finally {
    isLoading.value = false;
  }
});

const reloadData = async () => {
  try {
    isLoading.value = true;
    await applicationStore.fetchApplicationDetailsByUid(application_uid);
    await paymentStore.getPayments(applicationId.value);    
  } catch (error) {
    const toastStore = useToastStore();
    toastStore.showToastNotification(
      "Error fetching application details:",
      error
    );
  } finally {
    isLoading.value = false;
  }
};

const applicationDetails = computed(() => applicationStore.getApplicationDetails);

const getStatusText = (status) => {
  const StatusText = {
    created: "Select Quote",
    quoteAccepted: "Waiting for Insured",
    pendingApproval: "Pending Approval",
    activated: "Active",
    latePayment: "Late Payment",
    intentToCancel: "Intent to Cancel",
    canceled: "Canceled for NonPayment",
    voided: "Voided",
    completed: "Completed",
    flat_cancelled: "Flat Cancelled"
  };
  return StatusText[status] || status;
};

const getBadgeClass = (status) => {
  const BadgeClass = {
    "Select Quote": 'status-bg-select',
    "Waiting for Insured": 'status-bg-signatures',
    "Pending Approval": 'status-bg-pending',
    "Active": 'status-bg-activated',
    "Late Payment": 'status-bg-late',
    "Intent to Cancel": 'status-bg-intent',
    "Canceled for NonPayment": 'status-bg-cancelled',
    "Voided": 'status-bg-voided',
    "Completed": 'status-bg-completed',
    "Flat Cancelled": 'status-bg-flat_cancelled'
  };
  return BadgeClass[getStatusText(status)] || '';
};

const handleActivation = async (accountNumber) => {
  try {
    const response = await applicationStore.activateApplication(applicationId.value, accountNumber);
    if (response.status === 200) {
      toastStore.showToastNotification("Success", "Application activated successfully!");
      showActivatePopup.value = false;
    } else {
      throw new Error("Activation failed");
    }
  } catch (error) {
    toastStore.showToastNotification("Error", error.message || "Activation failed", "error");
  }
};

// Method to handle updates from the child component
const handleUpdate = async (newStatus) => {
  try {
    const response = await applicationStore.updateApplicationStatus(applicationDetails.value.applicationUid, newStatus);

    if (response.status === 200) {
      toastStore.showToastNotification("Success", "Application status updated successfully!");
      showUpdateStatusPop.value = false;
    } else {
      throw new Error("Failed to update status");
    }
  } catch (error) {
    toastStore.showToastNotification("Error", error.message || "Failed to update the status", "error");
  }
};

// Handle the confirmation result
function handleConfirmation(isConfirmed) {
  isPopupVisible.value = false;
  if (isConfirmed) {
    voidingApplication();
  } else {
    console.log('Action cancelled by the user');
  }
}

// void application
const voidingApplication = async () => {
  try {
    console.log("Voiding application with ID:", applicationId.value);
    console.log("Store methods:", Object.keys(applicationStore));
    // Call the voidApplication method from the store
    updateLoading.value = true
    const voidApp = applicationStore.voidApplication.bind(applicationStore);
    const response = await voidApp(applicationId.value);
    console.log("Response from voidApplication:", response);
    if (response && response.status === 200) {
      toastStore.showToastNotification(
        "Application Voided",
        "The application has been successfully voided."
      );
    }
  } catch (error) {
    toastStore.showToastNotification(
      "Error",
      "An error occurred while voiding the application. Please try again." + error.message,
    );
  } finally {
    updateLoading.value = false;
  }
};


const startEditing = () => {
  editedData.value = {
    name: applicationDetails.value.insured.name,
    phone: applicationDetails.value.insured.contactPhone,
    email: applicationDetails.value.insured.contactEmail,
    businessAddressAddres1: applicationDetails.value.insured.businessAddress.address1,
    businessAddressCity: applicationDetails.value.insured.businessAddress.city,
    businessAddressState: applicationDetails.value.insured.businessAddress.state,
    businessAddressZip: applicationDetails.value.insured.businessAddress.zip,
    businessAddressCountry: applicationDetails.value.insured.businessAddress.country,
  };
  isEditing.value = true;
};

const saveChanges = async () => {
  applicationDetails.value.insured.name = editedData.value.name.trim();
  applicationDetails.value.insured.contactPhone = editedData.value.phone.trim();
  applicationDetails.value.insured.contactEmail = editedData.value.email.trim();
  applicationDetails.value.insured.businessAddress.address1 = editedData.value.businessAddressAddres1.trim();
  applicationDetails.value.insured.businessAddress.city = editedData.value.businessAddressCity.trim();
  applicationDetails.value.insured.businessAddress.state = editedData.value.businessAddressState.trim();
  applicationDetails.value.insured.businessAddress.zip = editedData.value.businessAddressZip.trim();
  applicationDetails.value.insured.businessAddress.country = editedData.value.businessAddressCountry.trim();
  isEditing.value = false;
  updateLoading.value = true;
  
  try {
    const response =  await applicationStore.updateApplicationInsuredInfo();
    console.log(response, "fuera")
    

    if (response.status === 200) {
      updateLoading.value = false;
      console.log(response, "dentro")
      toastStore.showToastNotification("Success", "The insured info has been updated successfully!");
      showUpdateStatusPop.value = false;
    } else {
      updateLoading.value = false;
      throw new Error("Failed to update status");
    }
  } catch (error) {
    updateLoading.value = false;
    toastStore.showToastNotification("Error", error.message || "Failed to update the status", "error");
  }

};

const cancelEditing = () => {
  editedData.value.name = applicationDetails.value.insured.name;
  editedData.value.businessAddress =
    applicationDetails.value.insured.businessAddress.address1;
  editedData.value.phone = applicationDetails.value.insured.contactPhone;
  editedData.value.email = applicationDetails.value.insured.contactEmail;
  isEditing.value = false;
};
const reloadQuotes = async () => {  console.log('Event received');
  await applicationStore.fetchApplicationDetailsByUid(application_uid);
  console.log('Policies after reloadData:', applicationStore.applicationDetails.policies);
};

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isEditing.value) {
      cancelEditing();
    }
});


// Map insured
const mapInsured = (insured) => ({
  name: insured.name,
  address: {
    address1: insured.businessAddress.address1,    
    city: insured.businessAddress.city,          
    state: insured.businessAddress.state,
    zip: insured.businessAddress.zip,
  },
  contact: {
    name: insured.contactName,
    email: insured.contactEmail, 
    phone: insured.contactPhone,   
  },
});
// Map policies
const mapPolicies = (policies) =>
  policies.map((p) => ({
    auditablePolicy: p.auditablePolicy ?? false,
    carrierSameAsApplication: false,
    carrierUid: p.carrier?.uid ?? null,
    custom_guid: p.customGuid ?? null,
    daysToCancel: p.daysToCancel,
    directAppointment: false,
    effective_date: p.effectiveDate.split("T")[0],
    expiration_date: p.expirationDate?.split("T")[0] ?? null,
    fees: {
      policyFee: p.fees.find(fee => fee.feeTypeName === 'Policy Fee')?.feeAmount ?? 0,
      taxStampFee: p.fees.find(fee => fee.feeTypeName === 'Tax or Stamp Fee')?.feeAmount ?? 0,
      brokerFee: p.fees.find(fee => fee.feeTypeName === 'Broker Fee')?.feeAmount ?? 0,
    },
    hasFilings: p.hasFilings ?? false,
    hasShortRateTerms: p.hasShortRateTerms ?? false,
    intermediaryUid: p.intermediary?.uid ?? null,
    isCancellation: false,
		isEndorsement: false,
    lob_uid: p.lineOfBusiness?.uid ?? "",
    minimumEarnedPercent: p.minimumEarnedPercent ?? 0,
    policyNumber: p.policyNumber ?? null,
    policy_term: p.policyTerm ?? null,
    policyTermUnit: p.policyTermUnit ?? null,
    premium: p.premium,
    uid: p.policyUid ?? null    
}));

// Map payload
const mapApplicationDetailsToPhoenixRequest = (app) => {

  // Payload
  return {
    uid: app.applicationUid,
    brokerSignatureEmail: app.brokerSignatureEmail ?? null,
    agencyUid: app.agencyUid,
    type: app.applicationType,
    insured: mapInsured(app.insured),
    policies: mapPolicies(app.policies),
    confirmation_date: new Date().toISOString(),
    insuredSignatureEmail: app.insuredSignatureEmail    
  };
};

const applyProviderChange = async () => {
  if (!policy.value.intermediary) {
    toastStore.showToastNotification("Error", "Please select an intermediary.", "error");
    return;
  }

  try {
    updateLoading.value = true;

    const app = applicationStore.applicationDetails;
    const payload = mapApplicationDetailsToPhoenixRequest(app);
    
    const response = await applicationStore.requoteApplicationforProvider(payload, policy.value.intermediary.uid);
    if (response.status === 200) {
      toastStore.showToastNotification("Success", "Provider changed successfully!");
      await reloadData();
    } else {
      throw new Error("Failed to change provider");
    }
  } catch (error) {
    toastStore.showToastNotification("Error", error.message || "Failed to change provider", "error");
  } finally {
    updateLoading.value = false;
  }
};
//
const acceptedQuotes = computed(() => {
  const quotes = applicationStore.applicationDetails?.quotes || [];
  return quotes.filter(q => q.status === 'accepted');
});

</script>

<!-- ApplicationDetails.vue -->
<template>
  <div class="" v-if="isLoading">
    <MainLoader />
  </div>
  <div class="" v-else-if="updateLoading">
    <GenericLoader loadingText="Updating status..." />
  </div>
  <div class="" v-else>
    <CContainer v-if="applicationDetails">
      <CRow>
        <CCol>
          <!-- Badge Wrapper positioned at top-right -->
          <div class="d-flex justify-content-between align-items-center">
            <h1 v-if="!isEditing">{{ applicationDetails.insured.name }}</h1>
            <input v-else type="email" v-model="editedData.name" class="form-control d-inline w-auto ms-3"
              @keyup.enter="saveChanges" />
            <div class="d-flex justify-content-between align-items-center">
              <CBadge :class="getBadgeClass(applicationDetails.applicationStatus)">
                {{ getStatusText(applicationDetails.applicationStatus) }}
              </CBadge>
            </div>
          </div>

          <div class="d-flex align-items-start">
            <!-- Card Section -->
            <CCard class="mb-4 me-3" style="flex: 1;">
              <CCardBody>
                <CRow>
                  <CCol sm="6" class="d-flex ">
                    <h6 class="mb-0">Business Address:</h6>
                    <div v-if="!isEditing">
                      <p class="text-muted mb-0 ms-3">
                        {{ applicationDetails.insured.businessAddress.address1 }}<br />
                        {{ applicationDetails.insured.businessAddress.city }},
                        {{ applicationDetails.insured.businessAddress.state }}
                        {{ applicationDetails.insured.businessAddress.zip }}<br />
                        {{ applicationDetails.insured.businessAddress.country }}
                      </p>
                    </div>
                    <div v-else>
                      <div class="row">
                        <div class="col-md-6 mb-2">
                          <label for="address1" class="form-label">Address:</label>
                          <input id="address1" type="text" v-model="editedData.businessAddressAddres1"
                            class="form-control" @keyup.enter="saveChanges" />
                        </div>
                        <div class="col-md-6 mb-2">
                          <label for="city" class="form-label">City:</label>
                          <input id="city" type="text" v-model="editedData.businessAddressCity" class="form-control"
                            @keyup.enter="saveChanges" />
                        </div>
                      </div>
                      <div class="row">
                        <div class="col-md-6 mb-2">
                          <label for="state" class="form-label">State:</label>
                          <input id="state" type="text" v-model="editedData.businessAddressState" class="form-control"
                            @keyup.enter="saveChanges" />
                        </div>
                        <div class="col-md-6 mb-2">
                          <label for="zip" class="form-label">Zip:</label>
                          <input id="zip" type="text" v-model="editedData.businessAddressZip" class="form-control"
                            @keyup.enter="saveChanges" />
                        </div>
                      </div>
                      <div class="row">
                        <div class="col-md-6 mb-2">
                          <label for="country" class="form-label">Country:</label>
                          <input id="country" type="text" v-model="editedData.businessAddressCountry"
                            class="form-control" @keyup.enter="saveChanges" />
                        </div>
                      </div>
                    </div>
                  </CCol>
                  <CCol sm="6" class="d-flex">
                    <h6 class="mb-0">Agency:</h6>
                    <p class="text-muted mb-0 ms-3">
                      {{ applicationDetails.agencyName }}
                    </p>
                  </CCol>
                </CRow>
                <hr />
                <CRow>
                  <CCol sm="6" class="d-flex">
                    <h6 class="mb-0">Phone:</h6>
                    <p v-if="!isEditing" class="text-muted mb-0 ms-3">
                      {{ applicationDetails.insured.contactPhone }}
                    </p>
                    <input v-else type="text" v-model="editedData.phone" class="form-control d-inline w-auto ms-3"
                      @keyup.enter="saveChanges" />
                  </CCol>
                  <CCol sm="6" class="d-flex">
                    <h6 class="mb-0">Application UID:</h6>
                    <p class="text-muted mb-0 ms-3 text-break">
                      {{ applicationDetails.applicationUid }}
                    </p>
                  </CCol>
                </CRow>
                <CRow>
                  <CCol sm="6" class="d-flex my-3">
                    <h6 class="mb-0">Email:</h6>
                    <p v-if="!isEditing" class="text-muted mb-0 ms-3 text-break">
                      {{ applicationDetails.insured.contactEmail }}
                    </p>
                    <input v-else type="email" v-model="editedData.email" class="form-control d-inline w-auto ms-3"
                      @keyup.enter="saveChanges" />
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>

            <!-- Buttons Section -->
            <div class="d-flex flex-column mt-2" style="width: 20%;">
              <CButton v-if="applicationDetails.applicationStatus === 'pendingApproval'" color="success" class="mb-2"
                @click="showActivatePopup = true">Activate
              </CButton>
              <CButton @click="showUpdateStatusPop = true"
                style="background-color: white; color: black; border: 1px solid #527b80;" class="mb-2">
                Update Status
              </CButton>
              <CButton
                v-if="['created', 'quoteAccepted', 'pendingApproval'].includes(applicationDetails.applicationStatus)"
                @click="() => isPopupVisible = true" style="color: #db4464; border: 1px solid #db4464;"
                variant="outline" class="mb-2">
                Void
              </CButton>
              <CButton v-if="!isEditing" color="primary" @click="startEditing" class="mb-2">
                Edit
              </CButton>
              <div v-else>
                <button class="btn btn-success me-2" @click="saveChanges">
                  Save
                </button>
                <button class="btn btn-danger" @click="cancelEditing">
                  Cancel
                </button>
              </div>
              
            </div>
          </div>

          <!-- CONFIRMATION POPUP -->
          <ConfirmationPopup :isVisible="isPopupVisible" @confirm="handleConfirmation" title="Are you sure?"
            message="Do you want to void this application?" />

          <!-- Activate POPUP -->
          <ActivatePopup v-model:isVisible="showActivatePopup" title="Enter the Account Number"
            @activate="handleActivation" @close="showActivatePopup = false" />

          <!-- Activate POPUP -->
          <UpdateStatusPopup v-model:isVisible="showUpdateStatusPop" title="Update Status"
            :currentStatus="applicationDetails.applicationStatus" @update="handleUpdate"
            @close="showUpdateStatusPop = false" />


          <!-- Navlinks -->
          <CNav class="my-3" variant="tabs" role="tablist">
            <CNavItem>
              <CNavLink href="javascript:void(0);" :active="tabPaneActiveKey === 1" @click="tabPaneActiveKey = 1">
                Quotes
              </CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink href="javascript:void(0);" :active="tabPaneActiveKey === 2" @click="tabPaneActiveKey = 2">
                Policies
              </CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink href="javascript:void(0);" :active="tabPaneActiveKey === 3" @click="tabPaneActiveKey = 3">
                Endorsements
              </CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink href="javascript:void(0);" :active="tabPaneActiveKey === 4" @click="tabPaneActiveKey = 4">
                Notes
              </CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink href="javascript:void(0);" :active="tabPaneActiveKey === 5" @click="tabPaneActiveKey = 5">
                Payments
              </CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink href="javascript:void(0);" :active="tabPaneActiveKey === 6" @click="tabPaneActiveKey = 6">
                Files
              </CNavLink>
            </CNavItem>
              <CNavItem>
              <CNavLink href="javascript:void(0);" :active="tabPaneActiveKey === 7" @click="tabPaneActiveKey = 7">
                Disbursements
              </CNavLink>
            </CNavItem>
          </CNav>

          <CTabContent>
            <CTabPane role="tabpanel" :visible="tabPaneActiveKey === 1">
                <CRow class="mb-3 align-items-center" v-if=" applicationDetails.applicationStatus === 'created'">
                  <CCol sm="auto">
                  <label class="form-label mb-0">Change Provider:</label>
                  </CCol>
                  <CCol sm="3">
                  <multiselect
                  v-model="policy.intermediary"
                  :options="[
                  { name: 'Capital and others', uid: 'capital_and_others' },
                  { name: 'FIRST Insurance', uid: 'first_insurance' }
                  ]"
                  :searchable="false"
                  :close-on-select="true"
                  :clear-on-select="true"
                  :label="'name'"
                  :track-by="'uid'"
                  placeholder="Select Option"
                  class="form-control-sm"
                  />
                  </CCol>
                  <CCol sm="auto">
                  <CButton color="warning" @click="applyProviderChange">Apply</CButton>
                  </CCol>
                </CRow>
              <!-- <h2>Quotes</h2> -->
              <Quotes 
                v-if="applicationId && applicationDetails.quotes"
                :quotes="applicationDetails.quotes" 
                :application-id="applicationId" 
              />
            </CTabPane>
            <CTabPane role="tabpanel" :visible="tabPaneActiveKey === 2">
              <!-- <h2>Policies</h2> -->
              <Policies 
                :policies="applicationDetails.policies" 
                :status="applicationDetails.applicationStatus" 
                @requote-generated="reloadQuotes"
              />                
            </CTabPane>

            <CTabPane role="tabpanel" :visible="tabPaneActiveKey === 3">
              <!-- <h2>Policies</h2> -->
              <Endorsements 
                :endorsements="applicationDetails.endorsements" 
                :policies="applicationDetails.policies"
                :appId="applicationId" 
                :status="applicationDetails.applicationStatus" @endorsements-update="reloadData"/>
            </CTabPane>

            <CTabPane role="tabpanel" :visible="tabPaneActiveKey === 4">
              <Notes/>
            </CTabPane>
            <CTabPane role="tabpanel" :visible="tabPaneActiveKey === 5">
              <!-- Payments -->
              <Payments 
                v-if="applicationId"
                :applicationId="applicationId" 
                :acceptedQuote="acceptedQuotes"
                @payment-updated="reloadData" />
            </CTabPane>
            <CTabPane role="tabpanel" :visible="tabPaneActiveKey === 6">
              <!-- Files -->
              <Files 
                v-if="applicationId && applicationDetails.file"
                :fileData="applicationDetails.file" 
                :applicationId="applicationId"
                :applicationUid="applicationDetails.applicationUid" />
            </CTabPane>
            <CTabPane role="tabpanel" :visible="tabPaneActiveKey === 7">
              <!-- Disbursements -->
              <Disbursements 
                v-if="applicationId"  
                :fileData="applicationDetails.file" 
                :applicationId="applicationId" 
                :policies="applicationDetails.policies" 
                :endorsements="applicationDetails.endorsements" />
            </CTabPane>
          </CTabContent>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>

<style scoped></style>
