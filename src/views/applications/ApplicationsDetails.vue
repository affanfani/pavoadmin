<script setup>
import { useRoute } from "vue-router";
import { ref, onBeforeMount, computed } from "vue";
import { useApplicationStore } from "../../stores/applicationStore";
import { useToastStore } from "../../stores/toastStore";
import Policies from "../../components/Applications/Policies.vue";
import Quotes from "../../components/Applications/Quote.vue";
import Payments from "../../components/Applications/Payments.vue";
import MainLoader from "../../components/Loader/MainLoader.vue";
import GenericLoader from "../../components/Loader/GenericLoader.vue";
import Files from "../../components/Applications/Files.vue";
import * as yup from 'yup';
import ConfirmationPopup from "../../components/ConfirmationPopup.vue";

const applicationStore = useApplicationStore();
const route = useRoute();
const toastStore = useToastStore();
const id = route.params.id;
const isLoading = ref(true);
const updateLoading = ref(false)
const tabPaneActiveKey = ref(1);
const statusUpdateModal = ref(false);
const accountNumber = ref('');
const errorMessage = ref('');
const isPopupVisible = ref(false);

const validationSchema = yup.object({
  accountNumber: yup.string().required('Account number is required').label('Account Number'),
});

onBeforeMount(async () => {
  try {
    isLoading.value = true;
    await applicationStore.fetchApplicationDetails(id);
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

const applicationDetails = computed(() => applicationStore.getApplicationDetails);

const getStatusText = (status) => {
  const StatusText = {
    created: "Select Quote",
    quoteAccepted: "Waiting for Insured",
    pendingApproval: "Pending Approval",
    activated: "Active",
    latePayment: "Late Payment",
    intentToCancel: "Intent to Cancel",
    canceled: "Canceled",
    voided: "Voided"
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
    "Canceled": 'status-bg-cancelled',
    "Voided": 'status-bg-voided'
  };
  return BadgeClass[getStatusText(status)] || ''; 
};

const updateStatus = async () => {
  errorMessage.value = ''; 
  try {
    await validationSchema.validate({ accountNumber: accountNumber.value }, { abortEarly: false });
    updateLoading.value = true
    const res = await applicationStore.updateApplicationStatus(id, accountNumber.value);
    if ( res && res.status == 200){
      statusUpdateModal.value = false; 
      // await applicationStore.fetchApplicationDetails(id);
      location.reload()
      toastStore.showToastNotification("Success", "Application status updated successfully.");
    }

  } catch (error) {
    if (error.name === 'ValidationError') {
      errorMessage.value = error.errors[0];
    } else {
      toastStore.showToastNotification("Error updating application status:", error);
    }
  } finally {
    updateLoading.value = false;
  }
};

// Handle the confirmation result
function handleConfirmation(isConfirmed) {
  isPopupVisible.value = false;
  if (isConfirmed) {
    voidApplication();
  } else {
    console.log('Action cancelled by the user');
  }
}

// void application
const voidApplication = async () => {
  try {
    
    updateLoading.value = true
    const response = await applicationStore.voidApplication(id);
    if (response && response.status === 200) {
      toastStore.showToastNotification(
        "Application Voided",
        "The application has been successfully voided."
      );
    }
  } catch (error) {
    toastStore.showToastNotification(
      "Error",
      "An error occurred while voiding the application. Please try again.",
      "error"
    );
  }finally{
    updateLoading.value = false;
  }
};
</script>

<!-- ApplicationDetails.vue -->
<template>
  <div class="" v-if="isLoading">
    <MainLoader />
  </div>
  <div class="" v-else-if="updateLoading">
    <GenericLoader loadingText="Updating status..."/>
  </div>
  <div class=""v-else>
  <CContainer v-if="applicationDetails">
    <CRow>
      <CCol>
        <!-- Badge Wrapper positioned at top-right -->
        <div class="d-flex justify-content-between align-items-center">
          <h1>{{ applicationDetails.insured.name }}</h1>
          <div class="d-flex justify-content-between align-items-center">
            <span v-if="applicationDetails.applicationStatus === 'pendingApproval'">
              <CButton color="warning" @click="() => { statusUpdateModal = true }">Activate</CButton>
              <CModal 
                alignment="center"
                scrollable
                :visible="statusUpdateModal"
                @close="() => { statusUpdateModal = false }"
                aria-labelledby="application-status-update-modal"
              >
              <CForm >
                <CModalHeader>
                  <CModalTitle >Enter the Account Number</CModalTitle>
                </CModalHeader>
                <CModalBody v-if="updateLoading">
                  <GenericLoader loadingText="Updating status..."/>
                </CModalBody>
                <CModalBody v-else>
                  <CInputGroup>
                  <CFormInput type="" placeholder="Account Number" v-model="accountNumber"/>
                </CInputGroup>
                <CFormText class="text-danger" v-if="errorMessage">
                  {{ errorMessage }}
                </CFormText>
                </CModalBody>
                <CModalFooter>
                  <CButton color="warning" @click="() => { statusUpdateModal = false }" :disabled="updateLoading">
                    Close
                  </CButton>
                  <CButton color="primary" @click="updateStatus" :disabled="updateLoading">
                    Activate
                  </CButton>
                </CModalFooter>
              </CForm>
              </CModal>
            </span>
            
            <CButton v-if="['created','quoteAccepted','pendingApproval'].includes(applicationDetails.applicationStatus)"
            class="mx-2" color="danger" @click="() => isPopupVisible = true" >Void</CButton>
          <CBadge :class="getBadgeClass(applicationDetails.applicationStatus)">
            {{ getStatusText(applicationDetails.applicationStatus) }}
          </CBadge>
        </div>
        </div>

        <CCard class="mb-4">
          <CCardBody>
            <CRow>
              <CCol sm="6" class="d-flex ">
                <h6 class="mb-0">Business Address:</h6>
                <p class="text-muted mb-0 ms-3">
                  {{ applicationDetails.insured.businessAddress.address1 }}<br />
                  {{ applicationDetails.insured.businessAddress.city }},
                  {{ applicationDetails.insured.businessAddress.state }}
                  {{ applicationDetails.insured.businessAddress.zip }}<br />
                  {{ applicationDetails.insured.businessAddress.country }}
                </p>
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
                <p class="text-muted mb-0 ms-3">
                  {{ applicationDetails.insured.contactPhone }}
                </p>
              </CCol>
              <CCol sm="6" class="d-flex">
                <h6 class="mb-0">Application UID:</h6>
                <p class="text-muted mb-0 ms-3">
                  {{ applicationDetails.applicationUid }}
                </p>
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>

        <!-- CONFIRMATION POPUP -->
        <ConfirmationPopup :isVisible="isPopupVisible" @confirm="handleConfirmation" title="Are you sure?" message="Do you want to void this application?"/>
        
        <!-- Navlinks -->
        <CNav class="my-3"variant="tabs" role="tablist">
          <CNavItem>
            <CNavLink
              href="javascript:void(0);"
              :active="tabPaneActiveKey === 1"
              @click="tabPaneActiveKey = 1"
            >
              Quotes
            </CNavLink>
          </CNavItem>
          <CNavItem>
            <CNavLink
              href="javascript:void(0);"
              :active="tabPaneActiveKey === 2"
              @click="tabPaneActiveKey = 2"
            >
              Policies
            </CNavLink>
          </CNavItem>
          <CNavItem>
            <CNavLink
              href="javascript:void(0);"
              :active="tabPaneActiveKey === 3"
              @click="tabPaneActiveKey = 3"
            >
              Payments
            </CNavLink>
          </CNavItem>
          <CNavItem>
            <CNavLink
              href="javascript:void(0);"
              :active="tabPaneActiveKey === 4"
              @click="tabPaneActiveKey = 4"
              v-if="!['quoteAccepted', 'created'].includes(applicationDetails.applicationStatus)"
            >
              Files
            </CNavLink>
          </CNavItem>
        </CNav>

        <CTabContent>
          <CTabPane role="tabpanel" :visible="tabPaneActiveKey === 1">
            <!-- <h2>Quotes</h2> -->
            <Quotes :quotes="applicationDetails.quotes" />
          </CTabPane>
          <CTabPane role="tabpanel" :visible="tabPaneActiveKey === 2">
            <!-- <h2>Policies</h2> -->
            <Policies :policies="applicationDetails.policies" />
          </CTabPane>
          <CTabPane role="tabpanel" :visible="tabPaneActiveKey === 3">
            <!-- Payments -->
            <Payments :paymentData="applicationDetails.payments.paymentData"/>
          </CTabPane>
          <CTabPane role="tabpanel" :visible="tabPaneActiveKey === 4">
            <!-- Files -->
            <Files  :fileData="applicationDetails.file"/>
          </CTabPane>
        </CTabContent>
      </CCol>
    </CRow>
  </CContainer>
    </div>
</template>

<style scoped>
</style>
