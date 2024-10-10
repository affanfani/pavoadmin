<script setup>
import { useRoute } from "vue-router";
import { ref, onBeforeMount, computed } from "vue";
import { useApplicationStore } from "../../stores/applicationStore";
import { useToastStore } from "../../stores/toastStore";
import Policies from "../../components/Applications/Policies.vue";
import Quotes from "../../components/Applications/Quote.vue";

const applicationStore = useApplicationStore();
const route = useRoute();
const id = route.params.id;
const isLoading = ref(true);
const tabPaneActiveKey = ref(1);
const popUpModel = ref(false);
const accountNumber = ref('');
const applicationStatus = ref('')

onBeforeMount(async () => {
  try {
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

const applicationDetails = computed(() => applicationStore.applicationDetails);

const getStatusText = (status) => {
  const StatusText = {
    created: "Select Quote",
    quoteAccepted: "Waiting for Insured",
    pendingApproval: "Pending Approval",
    activated: "Active",
    latePayment: "Late Payment",
    intentToCancel: "Intent to Cancel",
    canceled: "Canceled",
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
    "Canceled": 'status-bg-cancelled'
  };
  return BadgeClass[getStatusText(status)] || ''; 
};

const updateStatus = async () => {
  if (!accountNumber.value) {
    const toastStore = useToastStore();
    toastStore.showToastNotification(
      "Error updating application status:",
      "Account number is required."
    );
    return;
  }
  try {
    await applicationStore.updateApplicationStatus(id, accountNumber.value);
    // Reload the page to reflect the updated status
    location.reload();
  } catch (error) {
    const toastStore = useToastStore();
    toastStore.showToastNotification(
      "Error updating application status:",
      error
    );
  } finally {
    popUpModel.value = false;
  }
};
</script>

<!-- ApplicationDetails.vue -->
<template>
  <CContainer v-if="applicationDetails">
    <CRow>
      <CCol>
        <!-- Badge Wrapper positioned at top-right -->
        <div class="d-flex justify-content-between align-items-center">
          <h1>{{ applicationDetails.insured.name }}</h1>
          <div class="d-flex justify-content-between align-items-center">
            <span class="mx-2" v-if="applicationDetails.applicationStatus === 'pendingApproval'">
              <CButton class="status-bg-select" @click="() => { popUpModel = true }">Activate</CButton>
              <CModal 
                alignment="center"
                scrollable
                :visible="popUpModel"
                @close="() => { popUpModel = false }"
                aria-labelledby="VerticallyCenteredExample2"
              >
                <CModalHeader>
                  <CModalTitle id="VerticallyCenteredExample2">Enter the Account Number</CModalTitle>
                </CModalHeader>
                <CModalBody>
                  <CFormInput type="email" id="exampleDropdownFormEmail1" placeholder="Account Number" v-model="accountNumber"/>
                </CModalBody>
                <CModalFooter>
                  <CButton color="warning" variant="outline" @click="() => { popUpModel = false }">
                    Close
                  </CButton>
                  <CButton color="primary" @click="updateStatus">
                    Activate
                  </CButton>
                </CModalFooter>
              </CModal>
            </span>
            
          <CBadge :class="getBadgeClass(applicationDetails.applicationStatus)">
            {{ getStatusText(applicationDetails.applicationStatus) }}
          </CBadge>
        </div>
        </div>

        <CCard class="mb-4">
          <CCardBody>
            <CRow>
              <CCol sm="6" class="d-flex">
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

        <CNav variant="tabs" role="tablist">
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
        </CNav>

        <CTabContent>
          <CTabPane role="tabpanel" :visible="tabPaneActiveKey === 1">
            <h2>Quotes</h2>
            <Quotes :quotes="applicationDetails.quotes" />
          </CTabPane>
          <CTabPane role="tabpanel" :visible="tabPaneActiveKey === 2">
            <h2>Policies</h2>
            <Policies :policies="applicationDetails.policies" />
          </CTabPane>
        </CTabContent>
      </CCol>
    </CRow>
  </CContainer>
</template>

<style scoped>
/* Add margin to the right of the badge */
rounded-pill.badge {
    font-weight: normal;
    font-size: small;
  }
  
  .status-bg-select {
    background-color: #ffcd6b;
    color: #000;
  }
  
  .status-bg-signatures {
    background-color: #ffcd6b;
    color: #000;
  }
  
  .status-bg-pending {
    background-color: #a5c1c4;
    color: #000;
  }
  
  .status-bg-activated {
    background-color: #007b86;
    color: #fff;
  }
  
  .status-bg-late {
    background-color: #ff0000;
    color: #fff;
  }
  
  .status-bg-intent {
    background-color: #ff0000;
    color: #fff;
  }
  
  .status-bg-cancelled {
    background-color: #a2a2a2;
    color: #fff;
  }

.align-self-start {
  margin-top: 0.5rem;
}
</style>
