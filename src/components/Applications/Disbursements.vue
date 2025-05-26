<script setup>
import { ref, onMounted, computed, watch } from "vue";
import { useApplicationStore } from "../../stores/applicationStore";
import { useRoute } from "vue-router";

const selectedPolicyUid = ref("");
const selectedEndorsementUid = ref(null);

// watch(selectedPolicyUid, (val) => {
//   newDisbursement.value.policyUid = val;
// });

watch(selectedPolicyUid, (val) => {
  if (!val) return;
  const parsed = JSON.parse(val);
  newDisbursement.value.policyUid = parsed.policyUid;
  selectedEndorsementUid.value = parsed.endorsementUid;
});

// defining the props expecting to recieve
const props = defineProps({
  policies: {
    type: Array,
    default: () => [],
  },
  endorsements: {
    type: Array,
    default: () => [],
  },
  applicationId: String,
  fileData: Array,
});

const applicationStore = useApplicationStore();
const route = useRoute();
const appUid = computed(() => route.params.id);

const applicationDisbursements = computed(() => applicationStore.applicationDisbursements);
const isLoading = computed(() => applicationStore.isDisbursementsLoading);

// Modal states
const showAddModal = ref(false);
const showDeleteModal = ref(false);
const disbursementsToDelete = ref(null);
const isSubmitting = ref(false);

const filteredPolicies = computed(() => {
  if (!selectedLineOfBusiness.value) return props.policies;
  return props.policies.filter(
    (p) => p.lineOfBusiness.name === selectedLineOfBusiness.value
  );
});



const newDisbursement = ref({
  amount: "",
  pay_to: "",
  payment_sent_on: "",
  policyUid:"", 
  notes: ""

});

// Loader
onMounted(async () => {
  await loadDisbursements();

  // If there's a value already, make sure it's formatted correctly
  if (newDisbursement.value.payment_sent_on) {
    newDisbursement.value.payment_sent_on = new Date(newDisbursement.value.payment_sent_on).toISOString().split('T')[0];
  }
});

// Methods
const loadDisbursements = async () => {
  await applicationStore.getDisbursements(appUid.value);
};

const openAddModal = () => {
  showAddModal.value = true;
  newDisbursement.value = {
    amount: "",
    pay_to: "",
    payment_sent_on: "",
    notes: "",
    policyUid: "",
  };
  selectedPolicyUid.value = ""; 
};

const closeAddModal = () => {
  showAddModal.value = false;
  newDisbursement.value = {
    amount: "",
    pay_to: "",
    payment_sent_on: "",
    policyUid: "",
    notes: ""
  };
};

const openDeleteModal = (disbursementsId) => {
  disbursementsToDelete.value = disbursementsId;
  showDeleteModal.value = true;
};

const closeDeleteModal = () => {
  showDeleteModal.value = false;
  disbursementsToDelete.value = null;
};

const saveDisbursements = async () => {
  if (!newDisbursement.value.amount || isNaN(parseFloat(newDisbursement.value.amount))) return;

  isSubmitting.value = true;
  await applicationStore.saveDisbursements(appUid.value, {
  ...newDisbursement.value,
  endorsementUid: selectedEndorsementUid.value,
  });
  isSubmitting.value = false;

  closeAddModal();
  await loadDisbursements();
};

const confirmDelete = async () => {
  if (!disbursementsToDelete.value) return;

  await applicationStore.deleteDisbursements(disbursementsToDelete.value);
  closeDeleteModal();
  await loadDisbursements();
};

const formatDate = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US");
};

const isFormValid = computed(() => {
  return newDisbursement.value.amount && !isNaN(parseFloat(newDisbursement.value.amount)) &&
         newDisbursement.value.pay_to && newDisbursement.value.payment_sent_on && newDisbursement.value.policyUid;
});

</script>

<template>
  <div>
    <CRow v-if="applicationDisbursements && applicationDisbursements.length">
  <CCol cols="12">
    <CCard class="mt-4 mb-3 boxShadow cardPavo rounded shadow-lg w-100">
      <CCardHeader class="d-flex justify-content-between bg-primary text-white">
        <div class="float-start mt-1"><strong>Disbursements</strong></div>
      </CCardHeader>
      <CCardBody class="py-4 card-table">
        <CListGroup>
          <!-- Header Row -->
          <CListGroupItem class="bg-light">
            <CRow>
            <CCol class="text-center fixed-col-15"><strong>Date Payment Sent</strong></CCol>
            <CCol class="text-center fixed-col-10"><strong>Amount</strong></CCol>
            <CCol class="text-center fixed-col-10"><strong>Paid To</strong></CCol>
            <CCol class="text-center fixed-col-25"><strong>Coverage Type</strong></CCol>
            <CCol class="text-center fixed-col-30"><strong>Notes</strong></CCol>
            <CCol class="text-center fixed-col-10"><strong>Action</strong></CCol>
            </CRow>
          </CListGroupItem>

          <!-- Data Rows -->
          <CListGroupItem v-for="disbursements in applicationDisbursements" :key="disbursements.id">
            <CRow>
              <CCol class="text-center fixed-col-15">{{ formatDate(disbursements.payment_date) }}</CCol>
              <CCol class="text-center fixed-col-10">
                ${{ Number(disbursements.amount).toLocaleString(undefined, { minimumFractionDigits: 2 }) }}
              </CCol>
              <CCol class="text-center fixed-col-10">{{ disbursements.pay_to }}</CCol>
              <CCol class="text-center fixed-col-25">{{ disbursements.coverage_type || "Not Available"}}</CCol>
              <CCol class="text-center fixed-col-30">{{ disbursements.notes }}</CCol>
              <CCol class="text-center fixed-col-10">
                <CButton 
                  color="danger" 
                  size="sm" 
                  variant="ghost"
                  @click="openDeleteModal(disbursements.id)"
                  style="background-color: transparent; color: black; border: none;"
                  class="no-hover"
                >
                  <CIcon icon="cil-trash" :style="{ color: 'black' }" />
                </CButton>
              </CCol>
            </CRow>
          </CListGroupItem>
        </CListGroup>
      </CCardBody>
    </CCard>
  </CCol>
</CRow>

    <CRow v-else>
      <CCol>
        <CAlert color="info" class="text-center">No disbursements available</CAlert>
      </CCol>
    </CRow>

    <CRow class="g-0 w-100">
      <CCol cols="12" class="d-flex justify-content-end mb-4">
        <CButton color="primary" @click="openAddModal" class="add-disbursements-btn">
          Add Disbursements
        </CButton>
      </CCol>
    </CRow>

    <!-- Add Disbursements Modal -->
    <CModal 
      :visible="showAddModal"
      @close="closeAddModal"
      alignment="center"
      size="md"
    >
      <CModalHeader>
        <CModalTitle>Add a new disbursement</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <CFormTextarea
          v-model="newDisbursement.amount"
          placeholder="Amount"
          rows="1"
          :disabled="isSubmitting"
        />
        <CFormInput
        v-model="newDisbursement.payment_sent_on"
        class="mt-2"
        type="date"
        placeholder="Payment Send On"
        :disabled="isSubmitting"
        />
        <CFormSelect
        v-model="newDisbursement.pay_to"
        class="mt-2"
        :disabled="isSubmitting"
        >
        <option value="" disabled selected>Select Paid To</option>
        <option value="Broker">Broker</option>
        <option value="Carrier">Carrier</option>
        <option value="GA">GA</option>
        <option value="Insured">Insured</option>
        <option value="Wholesaler">Wholesaler</option>
        <option value="Other">Other</option>
        </CFormSelect>
        <!-- <CFormTextarea
          v-model="newDisbursement.memo"
          class="mt-2"
          placeholder="Memo"
          rows="1"
          :disabled="isSubmitting"
        /> -->
        <!-- Policy Select -->
        <!-- <CFormSelect
          v-model="selectedPolicyUid"
          class="mt-2"
          :disabled="isSubmitting"
        >
          <option value="" disabled selected>Coverage Type</option>
          <option v-for="policy in props.policies" :key="policy.policyUid" :value="policy.policyUid">
            {{ policy.lineOfBusiness.name }}
          </option>
        </CFormSelect> -->
        <CFormSelect
          v-model="selectedPolicyUid"
          class="mt-2"
          :disabled="isSubmitting"
        >
          <option value="" disabled selected>Coverage Type</option>
          
          <!-- Policy Options -->
          <option 
            v-for="policy in props.policies" 
            :key="'policy-' + policy.policyUid" 
            :value="policy.policyUid"
          >
            {{ policy.lineOfBusiness.name }}
          </option>

          <!-- Endorsement Options -->
          <option 
          v-for="endorsement in props.endorsements" 
          :key="'endorsement-' + endorsement.endorsementUid" 
          :value="JSON.stringify({ policyUid: endorsement.policyUid, endorsementUid: endorsement.endorsementUid })"
        >
          Endorsement - {{ endorsement.lineOfBusinessName }} -- Eff. Date [{{ formatDate(endorsement.effectiveDate) }}]
        </option>
        </CFormSelect>
        <CFormTextarea
          v-model="newDisbursement.notes"
          class="mt-2"
          placeholder="Notes"
          rows="3"
          :disabled="isSubmitting"
        />
      </CModalBody>
      <CModalFooter>
        <CButton 
        color="primary" 
        @click="saveDisbursements"
        :disabled="isSubmitting || !isFormValid"
        >
        <CSpinner v-if="isSubmitting" size="sm" class="me-2" />
        Save
        </CButton>
      </CModalFooter>
    </CModal>

    <!-- Delete Confirmation Modal -->
    <CModal 
      :visible="showDeleteModal"
      @close="closeDeleteModal"
      alignment="center"
      size="md" 
    >
      <CModalHeader>
        <CModalTitle>Are you sure?</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <p>Do you want to delete this disbursement?</p>
      </CModalBody>
      <CModalFooter> 
        <CButton 
          color="warning"
          @click="closeDeleteModal"
          class="px-4 me-2"  
        >
          Close
        </CButton>
        <CButton 
          color="primary"
          @click="confirmDelete"
          class="px-4"
        >
          Continue
        </CButton>
      </CModalFooter>
    </CModal>
  </div>
</template>

<style scoped>
.card-table {
  min-height: 200px;
}

.boxShadow {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.cardPavo {
  background-color: #ffffff;
}

.add-disbursements-btn {
  min-width: 100px;
}

.no-hover:hover {
  background-color: transparent !important;
  color: black !important;
  border: none !important;
}

.fixed-col-10 {
  flex: 0 0 10% !important;
  max-width: 10% !important;
}

.fixed-col-30 {
  flex: 0 0 30% !important;
  max-width: 30% !important;
}

.fixed-col-15 {
  flex: 0 0 15% !important;
  max-width: 15% !important;
}

.fixed-col-25 {
  flex: 0 0 25% !important;
  max-width: 25% !important;
}

</style>
