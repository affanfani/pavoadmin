<script setup>
import { ref, onMounted, computed, watch, nextTick } from "vue";
import { useApplicationStore } from "../../stores/applicationStore";
import { useRoute } from "vue-router";

const selectedPolicyUid = ref("");
const selectedEndorsementUid = ref(null);
const editingDisbursementId = ref(null);

// Watch for changes in the coverage type select (policy or endorsement)
watch(selectedPolicyUid, (val) => {
  if (val === null || val === undefined) return;

  if (val === "__all") {
    newDisbursement.value.policyUid = "";
    selectedEndorsementUid.value = null;
    return;
  }

  try {
    const parsed = JSON.parse(val);
    newDisbursement.value.policyUid = parsed.policyUid;
    selectedEndorsementUid.value = parsed.endorsementUid;
  } catch (e) {
    newDisbursement.value.policyUid = val;
    selectedEndorsementUid.value = null;
  }
});

// Props from parent component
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


// Store and router data
const applicationStore = useApplicationStore();
const route = useRoute();
const appUid = computed(() => route.params.application_uid);

// Computed properties for disbursements
const applicationDisbursements = computed(() => applicationStore.applicationDisbursements);

// State variables
const showAddModal = ref(false);
const showDeleteModal = ref(false);
const disbursementsToDelete = ref(null);
const isSubmitting = ref(false);

// New disbursement data object
const newDisbursement = ref({
  amount: "",
  fees: "",
  pay_to: "",
  payment_sent_on: "",
  policyUid: "", 
  notes: ""
});

// Raw and formatted amount data
const rawAmount = ref("");
const maskedAmount = computed({
  get() {
    return formatAmount(rawAmount.value);
  },
  set(val) {
    rawAmount.value = parseAmountInput(val);
  }
});
// Raw and formatted fees data
const rawFees = ref("");
const maskedFees = computed({
  get() {
    return formatAmount(rawFees.value);
  },
  set(val) {
    rawFees.value = parseAmountInput(val);
  }
});


// Load disbursements on mount
onMounted(async () => {
  await loadDisbursements();

  // Format payment date if exists
  if (newDisbursement.value.payment_sent_on) {
    newDisbursement.value.payment_sent_on = new Date(newDisbursement.value.payment_sent_on).toISOString().split('T')[0];
  }
});

// Load disbursements data from the store
const loadDisbursements = async () => {
  await applicationStore.getDisbursements(appUid.value);
};

// Modal controls for adding and editing disbursements
const openAddModal = () => {
  showAddModal.value = true;
  editingDisbursementId.value = null;
  newDisbursement.value = {
    amount: "",
    fees: "",
    pay_to: "",
    payment_sent_on: "",
    notes: "",
    policyUid: "",
  };
  rawAmount.value = "";
  rawFees.value = "";
  selectedPolicyUid.value = "";
  selectedEndorsementUid.value = null;
};

const openEditModal = async (disbursement) => {
  showAddModal.value = true;
  editingDisbursementId.value = disbursement.id;

  const paymentDate = disbursement.payment_date
    ? (function() {
        const date = new Date(disbursement.payment_date);
        
        // Normalize the date to UTC and set the time to 00:00:00 for consistency
        date.setMinutes(date.getMinutes() - date.getTimezoneOffset()); // Convert to UTC

        // Format the date as YYYY-MM-DD (required by <input type="date">)
        return date.toISOString().split('T')[0];
      })()
    : "";

  newDisbursement.value = {
    amount: disbursement.amount,
    fees: disbursement.fees,
    pay_to: disbursement.pay_to,
    payment_sent_on: paymentDate,
    notes: disbursement.notes || "",
    policyUid: disbursement.policy_uid || "",
  };
  rawAmount.value = disbursement.amount.toString();
  rawFees.value = disbursement.fees.toString() || "";

  await nextTick();

  if (disbursement.endorsement_uid) {
    selectedPolicyUid.value = JSON.stringify({
      policyUid: disbursement.policy_uid,
      endorsementUid: disbursement.endorsement_uid,
    });
    selectedEndorsementUid.value = disbursement.endorsement_uid;
  } else if (!disbursement.policy_uid) {
    selectedPolicyUid.value = "__all"; 
    selectedEndorsementUid.value = null;
  } else {
    selectedPolicyUid.value = disbursement.policy_uid;
    selectedEndorsementUid.value = null;
  }
};

const closeAddModal = () => {
  showAddModal.value = false;
  newDisbursement.value = {
    amount: "",
    fees: "",
    pay_to: "",
    payment_sent_on: "",
    policyUid: "",
    notes: ""
  };
  rawAmount.value = "";
  selectedPolicyUid.value = "";
  selectedEndorsementUid.value = null;
};

// Modal controls for deleting disbursements
const openDeleteModal = (disbursementsId) => {
  disbursementsToDelete.value = disbursementsId;
  showDeleteModal.value = true;
};

const closeDeleteModal = () => {
  showDeleteModal.value = false;
  disbursementsToDelete.value = null;
};

// Save new disbursement
const saveDisbursements = async () => {
  const cleanAmount = parseFloat(rawAmount.value);
  const cleanFees = rawFees.value ? parseFloat(rawFees.value) : 0;

  if (!cleanAmount || isNaN(cleanAmount)) return;
  
  isSubmitting.value = true;
  await applicationStore.saveDisbursements(String(props.applicationId), {
    ...newDisbursement.value,
    amount: cleanAmount,
    fees: cleanFees,
    endorsementUid: selectedEndorsementUid.value,
  });
  isSubmitting.value = false;

  closeAddModal();
  await loadDisbursements();
};

// Update existing disbursement
const updateDisbursements = async () => {
  if (!editingDisbursementId.value) return;

  const cleanAmount = parseFloat(rawAmount.value);
  const cleanFees = rawFees.value ? parseFloat(rawFees.value) : 0;

  if (!cleanAmount || isNaN(cleanAmount)) return;

  isSubmitting.value = true;
  await applicationStore.updateDisbursement(
    appUid.value,
    editingDisbursementId.value,
    {
      ...newDisbursement.value,
      amount: cleanAmount,
      fees: cleanFees,
      endorsementUid: selectedEndorsementUid.value,
    }
  );
  isSubmitting.value = false;

  closeAddModal();
  await loadDisbursements();
};

// Confirm delete disbursement
const confirmDelete = async () => {
  if (!disbursementsToDelete.value) return;

  await applicationStore.deleteDisbursements(disbursementsToDelete.value);
  closeDeleteModal();
  await loadDisbursements();
};

// Format date function
const formatDate = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US");
};

// Form validation check
const isFormValid = computed(() => {
  const amountNumber = parseFloat(rawAmount.value);
  return amountNumber > 0 && 
         newDisbursement.value.pay_to &&
         newDisbursement.value.payment_sent_on;
});

// Parsing and formatting the amount
function parseAmountInput(value) {
  if (!value) return "";
  let clean = value.replace(/[$,]/g, "");
  clean = clean.replace(/[^\d.]/g, "");
  const parts = clean.split('.');
  if(parts.length > 2){
    clean = parts[0] + '.' + parts.slice(1).join('');
  }
  return clean;
}

function formatAmount(value) {
  if (!value) return "";
  const num = Number(value);
  if (isNaN(num)) return "";
  return num.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 20 });
}

// Amount field blur handler
function onAmountBlur() {
  if (!rawAmount.value) return;
  rawAmount.value = Number(parseAmountInput(rawAmount.value)).toFixed(2);
}

// Fees field blur handler
function onFeesBlur() {
  if (!rawFees.value) return;
  rawFees.value = Number(parseAmountInput(rawFees.value)).toFixed(2);
  newDisbursement.value.fees = rawFees.value; 
}

watch(rawFees, (val) => {
  newDisbursement.value.fees = val;
});

// Check if we are editing a disbursement
const isEditing = computed(() => editingDisbursementId.value !== null);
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
            <div class="disbursement-list">
              <CListGroup>
                <!-- Header Row -->
                <CListGroupItem class="bg-light">
                  <CRow>
                    <CCol class="text-center fixed-col-10"><strong>Date Payment Sent</strong></CCol>
                    <CCol class="text-center fixed-col-10"><strong>Amount</strong></CCol>
                    <CCol class="text-center fixed-col-10"><strong>Fees</strong></CCol>
                    <CCol class="text-center fixed-col-10"><strong>Paid To</strong></CCol>
                    <CCol class="text-center fixed-col-25"><strong>Coverage Type</strong></CCol>
                    <CCol class="text-center fixed-col-25"><strong>Notes</strong></CCol>
                    <CCol class="text-center fixed-col-10"><strong>Action</strong></CCol>
                  </CRow>
                </CListGroupItem>

                <!-- Data Rows -->
                <CListGroupItem v-for="disbursements in applicationDisbursements" :key="disbursements.id">
                  <CRow class="no-wrap-row">
                    <CCol class="text-center fixed-col-10">{{ formatDate(disbursements.payment_date) }}</CCol>
                    <CCol class="text-center fixed-col-10">
                      ${{ Number(disbursements.amount).toLocaleString(undefined, { minimumFractionDigits: 2 }) }}
                    </CCol>
                    <CCol class="text-center fixed-col-10">
                      ${{ Number(disbursements.fees).toLocaleString(undefined, { minimumFractionDigits: 2 }) }}
                    </CCol>
                    <CCol class="text-center fixed-col-10">{{ disbursements.pay_to }}</CCol>
                    <CCol class="text-center fixed-col-25">
                      {{
                        disbursements.endorsement_uid
                          ? `${disbursements.coverage_type} (Endorsement)`
                          : (disbursements.coverage_type || "All Policies")
                      }}
                    </CCol>
                    <CCol class="text-center fixed-col-25">{{ disbursements.notes }}</CCol>
                    <CCol class="text-center fixed-col-10">
                      <CButton 
                        class="no-hover"
                        size="sm" 
                        variant="ghost"
                        @click="openEditModal(disbursements)"
                        color="primary" 
                        style="background-color: transparent; color: #006269; border: none; text-decoration: underline;"
                      >
                      
                        Edit

                      </CButton>


                    </CCol>
                  </CRow>
                </CListGroupItem>
              </CListGroup>
            </div>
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
        <CModalTitle>{{ editingDisbursementId !== null ? 'Edit disbursement' : 'Add a new disbursement' }}</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <CFormInput 
          v-model="maskedAmount"
          placeholder="Amount"
          type="text"
          :disabled="isSubmitting"
          @blur="onAmountBlur"
        />
        <CFormInput 
          v-model="maskedFees"
          class="mt-2"
          placeholder="Fees"
          type="text"
          :disabled="isSubmitting"
          @blur="onFeesBlur"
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
          <option value="" disabled :selected="editingDisbursementId === null">Select Paid To</option>
          <option value="Broker">Broker</option>
          <option value="Carrier">Carrier</option>
          <option value="GA">GA</option>
          <option value="Insured">Insured</option>
          <option value="Wholesaler">Wholesaler</option>
          <option value="Other">Other</option>
        </CFormSelect>
        <CFormSelect
          v-model="selectedPolicyUid"
          :key="editingDisbursementId" 
          class="mt-2"
          :disabled="isSubmitting"
        >
          <option value="" disabled :selected="editingDisbursementId === null" v-if="!isEditing">Coverage Type</option>
          <option value="__all" >All Policies</option>
          <option 
            v-for="policy in props.policies" 
            :key="'policy-' + policy.policyUid" 
            :value="policy.policyUid"
          >
            {{ policy.lineOfBusiness.name }}
          </option>          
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

      <!-- Footer for Add/Edit Modal -->
      <CModalFooter class="d-flex justify-content-between" v-if="editingDisbursementId !== null">
        <CButton 
          style="background-color: #EF376E; color: white; border: none;"
          class="px-4"
          @click="openDeleteModal(editingDisbursementId)"
        >
          Delete
        </CButton>

        <div class="d-flex gap-2 ms-auto">
          <CButton 
            style="background-color: #FFCC00; color: black; border: none;"
            class="px-4"
            @click="closeAddModal"
          >
            Close
          </CButton>

          <CButton 
            color="primary" 
            class="px-4"
            @click="updateDisbursements"
            :disabled="isSubmitting || !isFormValid"
          >
            <CSpinner v-if="isSubmitting" size="sm" class="me-2" />
            Save
          </CButton>
        </div>
      </CModalFooter>

      <!-- Footer for Add Modal -->
      <CModalFooter v-else>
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
  min-width: 100px;
}

.fixed-col-30 {
  flex: 0 0 30% !important;
  max-width: 30% !important;
  min-width: 220px;
}

.fixed-col-15 {
  flex: 0 0 15% !important;
  max-width: 15% !important;
  min-width: 120px;
}

.fixed-col-25 {
  flex: 0 0 25% !important;
  max-width: 25% !important;
  min-width: 200px;
}

.disbursement-list {  
  overflow-x: auto;
  width: 100%;
}

.table-scroll-wrapper {
  overflow-x: auto;
  width: 100%;
}

.no-wrap-row {  
  flex-wrap: nowrap !important;
}

.table-scroll-wrapper .col {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.list-group-fixed-width {
  width: max-content;
  min-width: 100%;
  border: 1px solid #dee2e6;
  border-radius: 0.25rem;
}

.no-wrap-row .col {
  white-space: nowrap;
}

</style>
