<!-- Policies.vue -->
<template>
<CContainer v-if="isLoading">
  <UpdateLoading/>
</CContainer>

  <CContainer v-else>
    <CRow class="mb-3">
      <!-- Button policies -->
        <div 
          class="tooltip-wrapper" 
          :class="{ 'cursor-not-allowed': statusText !== 'Select Quote' }"
          @mouseover="statusText !== 'Select Quote' && showTooltip($event)"
          @mouseout="statusText !== 'Select Quote' && hideTooltip()"
        >          
          <CButton
            color="warning"
            class="text-dark fw-bold me-2"
            :class="{ 'opacity-50': statusText !== 'Select Quote' || isRequoting }"
            :disabled="statusText !== 'Select Quote' || isRequoting"
            @click="statusText === 'Select Quote' && generateNewQuotes()"
          >
            {{ isRequoting ? 'Generating…' : 'Generate New Quotes' }}
          </CButton>


          <teleport to="body">
            <div v-if="tooltipVisible" class="tooltip-fixed" :style="tooltipStyle">
              Re-Quoting is only available during Select Quote status.
            </div>
          </teleport>
        </div>
    </CRow>

    <CRow v-if="policies && policies.length">
      <CCol v-for="(policy, index) in policies" :key="index" xs="12" md="6" lg="4" class="mb-4">
        <CCard>
            <CCardHeader class="bg-primary text-white d-flex justify-content-between align-items-center">
            <strong>Policy #{{ index + 1 }}</strong>
            <template v-if="editingIndex !== index">
                <div class="edit-button-wrapper">
                  <CButton 
                    color='light'
                    size="sm" 
                    :disabled="!canEditPolicy"
                    @click="startEditing(policy, index)"
                  >
                    Edit
                  </CButton>
                  <!-- Custom tooltip for better reliability and more control -->
                  <div 
                    v-if="!canEditPolicy" 
                    class="custom-tooltip"
                    :class="{ 'show': hoveredIndex === index }"
                    @mouseenter="hoveredIndex = index"
                    @mouseleave="hoveredIndex = null"
                  >
                    This policy can't be updated due to the current application status
                  </div>
                </div>
              </template>
            <template v-else >
              <CButtonGroup size="sm" class="gap-2">
              <CButton color="success"  @click="saveChanges(index)">Save</CButton>
              <CButton color="danger"   @click="cancelEditing(index)">Cancel</CButton>
            </CButtonGroup>
            </template>
          </CCardHeader>

          <CCardBody class="card-body">
            <CListGroup v-if="editingIndex !== index">
              <CListGroupItem ><strong>Line of Business:</strong> {{ policy.lineOfBusiness.name }}</CListGroupItem>
              <CListGroupItem ><strong>Carrier:</strong> {{ policy.carrier ? policy.carrier.name : 'N/A' }}</CListGroupItem>
              <CListGroupItem><strong>Wholesaler/GA:</strong> {{ policy.intermediary.name }}</CListGroupItem>
              <CListGroupItem><strong>Effective Date:</strong> {{ new Date(policy.effectiveDate).toLocaleString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' }).replace(',', '')}}</CListGroupItem>
              <CListGroupItem><strong>Expiration Date:</strong> {{ new Date(policy.expirationDate).toLocaleString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' }).replace(',', '') }}</CListGroupItem>
              <CListGroupItem><strong>Premium:</strong> {{ formatCurrency(policy.premium) }}</CListGroupItem>
              <CListGroupItem><strong>Taxes:</strong> {{ formatCurrency(policy.fees.find(fee => fee.feeTypeName === 'Tax or Stamp Fee') ? policy.fees.find(fee => fee.feeTypeName === 'Tax or Stamp Fee').feeAmount : 'N/A') }} </CListGroupItem>
              <CListGroupItem><strong>Policy Fee:</strong> {{ formatCurrency(policy.fees.find(fee => fee.feeTypeName === 'Policy Fee') ? policy.fees.find(fee => fee.feeTypeName === 'Policy Fee').feeAmount : 'N/A') }} </CListGroupItem>
              <CListGroupItem><strong>Broker Fee:</strong> {{ formatCurrency(policy.fees.find(fee => fee.feeTypeName === 'Broker Fee') ? policy.fees.find(fee => fee.feeTypeName === 'Broker Fee').feeAmount : 'N/A') }} </CListGroupItem>
              <CListGroupItem><strong>Days to Cancel:</strong> {{ policy.daysToCancel}}</CListGroupItem>
              <CListGroupItem><strong>Minimum Earned Percent :</strong> {{policy.minimumEarnedPercent}} %</CListGroupItem>
              <CListGroupItem><strong>Short Rate Terms:</strong>  <CBadge class="mx-2" :color="policy.hasShortRateTerms ? 'success' : 'danger'">{{ policy.hasShortRateTerms ? '✓' : '✗' }}</CBadge></CListGroupItem>
              <CListGroupItem><strong>has Filings:</strong>   <CBadge class="mx-2" :color="policy.hasFilings ? 'success' : 'danger'">{{ policy.hasFilings ? '✓' : '✗' }}</CBadge></CListGroupItem>
              <CListGroupItem><strong>auditable Policy:</strong>  <CBadge class="mx-2" :color="policy.auditablePolicy ? 'success' : 'danger'">{{ policy.auditablePolicy ? '✓' : '✗' }}</CBadge></CListGroupItem>
              <CListGroupItem v-if="policy.policyNumber !== 'TBD'"><strong>Policy Number:</strong> {{ policy.policyNumber }}</CListGroupItem>
            </CListGroup>
            <CListGroup v-else>
              <CListGroupItem>
                <strong>Line of Business (Coverage Type):</strong>
                <multiselect
                    v-model="policy.lineOfBusiness"
                    :options="filteredLobs"
                    :searchable="true"
                    :close-on-select="true"
                    :clear-on-select="true"
                    :label="'name'"
                    :track-by="'uid'"
                    placeholder="Select Line of Business"
                  />
              </CListGroupItem>
              <CListGroupItem>
                <strong>Carrier (Insurance Company):</strong>
                <multiselect
                    v-model="policy.carrier"
                    :options="filteredCarriers"
                    :searchable="true"
                    :close-on-select="true"
                    :clear-on-select="true"
                    :label="'name'"
                    :track-by="'uid'"
                    placeholder="Select Carrier"
                  />
              </CListGroupItem>
              <CListGroupItem>
                <strong>Wholesaler/GA:</strong>
                <multiselect
                    v-model="policy.intermediary"
                    :options="filteredWholesalers"
                    :searchable="true"
                    :close-on-select="true"
                    :clear-on-select="true"
                    :label="'name'"
                    :track-by="'uid'"
                    placeholder="Select Carrier"
                  />
              </CListGroupItem>
                <CListGroupItem>
                <strong>Premium:</strong>
                <CInputGroup>
                  <CInputGroupText>$</CInputGroupText>
                  <CFormInput v-model.number="policy.premium" type="number" min="0" step="0.01" />
                </CInputGroup>
                </CListGroupItem>
                <CListGroupItem>
                <strong>Taxes:</strong>
                <CInputGroup>
                  <CInputGroupText>$</CInputGroupText>
                  <CFormInput v-model.number="policy.taxes" type="number" min="0" step="0.01" />
                </CInputGroup>
                </CListGroupItem>
                <CListGroupItem>
                <strong>Policy Fee:</strong>
                <CInputGroup>
                  <CInputGroupText>$</CInputGroupText>
                  <CFormInput v-model.number="policy.policyFee" type="number" min="0" step="0.01" />
                </CInputGroup>
                </CListGroupItem>
                <CListGroupItem>
                <strong>Broker Fee:</strong>
                <CInputGroup>
                  <CInputGroupText>$</CInputGroupText>
                  <CFormInput v-model.number="policy.brokerFee" type="number" min="0" step="0.01" />
                </CInputGroup>
                </CListGroupItem>
                <CListGroupItem>
                <strong>Effective Date:</strong>
                <CFormInput
                  v-model="policy.effectiveDate"
                  class="mt-2"
                  type="date"
                  :disabled="isSubmitting"
                />
              </CListGroupItem>

              <CListGroupItem>
                <strong>Expiration Date:</strong>
                <CFormInput
                  v-model="policy.expirationDate"
                  class="mt-2"
                  type="date"
                  :disabled="isSubmitting"
                />
              </CListGroupItem>

              <CListGroupItem>
                <strong>Days to Cancel:</strong>
                <CFormInput
                  v-model.number="policy.daysToCancel"
                  class="mt-2"
                  type="number"
                  :disabled="isSubmitting"
                  min="0"
                />
              </CListGroupItem>

              <CListGroupItem>
                <strong>Minimum Earned Percent:</strong>
                <CFormInput
                  v-model.number="policy.minimumEarnedPercent"
                  class="mt-2"
                  type="number"
                  :disabled="isSubmitting"
                  min="0"
                  step="0.01"
                />
              </CListGroupItem>
             
              <CListGroupItem>
              <strong>Short Rate Terms:</strong>
              <CFormCheck
                v-model="policy.hasShortRateTerms"
                :disabled="isSubmitting"
                style="margin-left: 10px;"
              />
            </CListGroupItem>

              <CListGroupItem>
              <strong>Has Filings:</strong>
              <CFormCheck
                v-model="policy.hasFilings"
                :disabled="isSubmitting"
                style="margin-left: 10px;"  
              />
            </CListGroupItem>

            <CListGroupItem>
              <strong>Auditable Policy:</strong>
              <CFormCheck
                v-model="policy.auditablePolicy"
                :disabled="isSubmitting"
                style="margin-left: 10px;"  
              />
            </CListGroupItem>
            </CListGroup>
          </CCardBody>

          <CCardFooter class="">
              <p><strong>Created At:</strong> {{new  Date(policy.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', '') }}</p>
              <p><strong>Updated At:</strong> {{ policy.updatedAt ? new Date(policy.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',hour12:false }).replace(',', '') : 'N/A' }}</p>
            </CCardFooter>
        </CCard>
      </CCol>
    </CRow>
    <CRow v-else>
      <CCol>
        <CAlert color="info">No policies available</CAlert>
      </CCol>
    </CRow>
  </CContainer>
</template>

<script setup>
import Multiselect from 'vue-multiselect'
import { formatCurrency } from "@/utils/format";
import { ref, onBeforeMount, reactive, computed} from "vue";
import { useCarrierStore } from "@/stores/carriers";
import { useWholesalersGAsStore } from "@/stores/Wholesalers-GAs";
import { useLineOfBusinessStore } from "@/stores/lineOfBusinessStore";
import { usePolicyStore } from "@/stores/policyStore";
import { useToastStore } from "../../stores/toastStore";
import UpdateLoading from "../../components/Loader/UpdateLoading.vue";
import { useApplicationStore } from '../../stores/applicationStore';


const props = defineProps({
  policies: {
    type: Array,
    required: true,
  },
  status: {
    type: String,
    required: true,
  },
  applicationUid: { 
    type: String, 
    required: true 
  },
});

const canEditPolicy = computed(() => {
    return props.status === 'created' || props.status === 'activated';
  });

const toastStore = useToastStore();
const policyStore = usePolicyStore();
const carriersStore = useCarrierStore();
const applicationStore = useApplicationStore();
const wholesalersGAsStore = useWholesalersGAsStore();
const lobStore = useLineOfBusinessStore();
const filteredCarriers = ref([]);
const filteredWholesalers = ref([]);
const filteredLobs = ref([]);
const isEditing = ref(false);
const policiesValue = ref({});
const isLoading = ref(false);
const isRequoting = ref(false)
const tooltipVisible = ref(false);
const tooltipStyle = ref({ top: '0px', left: '0px' });

const editingIndex = ref(null) 
const originalPolicyBackup  = ref(null) 
const lastRequoteSnapshot = ref([])
const lastEditedPolicy = ref(null);

const emit = defineEmits(['requote-generated']);

onBeforeMount(async () => {
  try {
    await carriersStore.fetchCarriers();
    filteredCarriers.value = carriersStore.carriers;

    await wholesalersGAsStore.fetchWholesalersGAs();
    filteredWholesalers.value = wholesalersGAsStore.wholesalersGAs;

    await lobStore.fetchLobs();
    filteredLobs.value = lobStore.lobs;

  } catch (error) {
    // toastStore.showToastNotification("Error fetching carriers:", error);
  } finally {
    // isLoading.value = false;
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
const mapApplicationDetailsToPhoenixRequest = (app, editedPolicy = null) => {
  // Policies
  const updatedPolicies = app.policies.map(p =>
    editedPolicy && p.policyUid === editedPolicy.policyUid
      ? { ...p, ...editedPolicy }
      : p
  );
  // Payload
  return {
    uid: app.applicationUid,
    brokerSignatureEmail: app.brokerSignatureEmail ?? null,
    agencyUid: app.agencyUid,
    type: app.applicationType,
    insured: mapInsured(app.insured),
    policies: mapPolicies(updatedPolicies),
    confirmation_date: new Date().toISOString(),
    insuredSignatureEmail: app.insuredSignatureEmail    
  };
};
// Generate requote
const generateNewQuotes = async() => {
  // If there is an open edition, ask to save/cancel first
  if (editingIndex.value !== null) {
    toastStore.showToastNotification(
      'Info',
      'You have unsaved edits. Please Save or Cancel before generating new quotes.'
    )
    return
  }
  // Compare against the snapshot of the last re-quote
  const current = props.policies.map(p => normalizePolicy(p))
  const diffsUids = []
  for (let i = 0; i < current.length; i++) {
    const prev = lastRequoteSnapshot.value[i]
    if (!prev || changedForRequote(current[i], prev)) { 
      diffsUids.push(current[i].policyUid)
    }
  }
  // If there are no changes to any policy, display the required pop-up
  if (diffsUids.length === 0) {
    toastStore.showToastNotification(
      'Info',
      'No changes were made to any policy. Please make a change first.'
    )
    return
  }
  
  try {
    isRequoting.value = true
    isLoading.value   = true
        
    const app = applicationStore.applicationDetails;
    const payload = mapApplicationDetailsToPhoenixRequest(app, lastEditedPolicy.value);
    
    await applicationStore.updateApplication(app.applicationUid, payload)    
    emit('requote-generated');

    toastStore.showToastNotification('Success', `New quotes generated.`)
  } catch (e) {
    toastStore.showToastNotification('Error', e.message || 'Failed to generate new quotes','error')
  } finally {
    isRequoting.value = false
    isLoading.value   = false
  }
}
// Map of correspondence between the internal states of the application
const statusText = computed(() => {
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
  }
  return StatusText[props.status] || props.status
})
//Display tooltip for generating a new quote
const showTooltip = (event) => {
  const button = event.currentTarget; 
  const rect = button.getBoundingClientRect(); 

  tooltipStyle.value = {
    top: `${rect.top - 35}px`,
    left: `${rect.left + rect.width / 2 - 500}px`,
    transform: 'translateX(-50%)'
  };

  tooltipVisible.value = true;
};
// Hide tooltip generate new quote
const hideTooltip = () => {
  tooltipVisible.value = false;
};

const startEditing = (policy, idx) => {
  const brokerFee = policy.fees?.find(f => f.feeTypeName === 'Broker Fee');
  policy.brokerFee = brokerFee ? brokerFee.feeAmount : 0;

  const policyFee = policy.fees?.find(f => f.feeTypeName === 'Policy Fee');
  policy.policyFee = policyFee ? policyFee.feeAmount : 0;

  const taxFee = policy.fees?.find(f => f.feeTypeName === 'Tax or Stamp Fee');
  policy.taxes = taxFee ? taxFee.feeAmount : 0;

  editingIndex.value = idx;
  originalPolicyBackup.value = JSON.parse(JSON.stringify(policy));

  // Convert dates to the correct format to be showmn in the 
  policy.effectiveDate = formatDate(policy.effectiveDate);
  policy.expirationDate = formatDate(policy.expirationDate);

  policiesValue.value.lineOfBusiness = policy.lineOfBusiness;
  policiesValue.value.carrier = policy.carrier;
  policiesValue.value.intermediary = policy.intermediary;
  policiesValue.value.premium = policy.premium;
  policiesValue.value.brokerFee = policy.brokerFee;
  policiesValue.value.policyFee = policy.policyFee;
  policiesValue.value.taxes = policy.taxes;
  policiesValue.value.effectiveDate = policy.effectiveDate;
  policiesValue.value.expirationDate = policy.expirationDate;
  policiesValue.value.daysToCancel = policy.daysToCancel;
  policiesValue.value.minimumEarnedPercent = policy.minimumEarnedPercent;
  policiesValue.value.hasFilings = policy.hasFilings;
  policiesValue.value.auditablePolicy = policy.auditablePolicy;
  policiesValue.value.hasShortRateTerms = policy.hasShortRateTerms;

  isEditing.value = true;
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toISOString().split('T')[0];
};
const cancelEditing = (idx) => {
  // restore the copy and exit edit mode
  Object.assign(props.policies[idx], originalPolicyBackup.value)
  editingIndex.value = null

};
// Save Changes
async function saveChanges (idx) {
  const policy     = props.policies[idx]
  const prev       = originalPolicyBackup.value
  const diff       = { policyUid: policy.policyUid }

  // We only send fields that changed
  if (policy.lineOfBusiness?.uid !== prev.lineOfBusiness?.uid)
    diff.lineOfBusinessUid = policy.lineOfBusiness.uid
  if (policy.carrier?.uid       !== prev.carrier?.uid)
    diff.carrierUid       = policy.carrier.uid
  if (policy.intermediary?.uid  !== prev.intermediary?.uid)
    diff.intermediaryUid  = policy.intermediary.uid
  if (policy.premium       !== prev.premium)       diff.premium       = policy.premium
  if (policy.brokerFee     !== prev.brokerFee)     diff.brokerFee     = policy.brokerFee
  if (policy.policyFee     !== prev.policyFee)     diff.policyFee     = policy.policyFee
  if (policy.taxes         !== prev.taxes)         diff.taxStampFee   = policy.taxes
  if (policy.effectiveDate !== prev.effectiveDate) diff.effectiveDate = policy.effectiveDate  
  if (policy.expirationDate !== prev.expirationDate) diff.expirationDate = policy.expirationDate
  if (policy.daysToCancel !== prev.daysToCancel) diff.daysToCancel = policy.daysToCancel
  if (policy.minimumEarnedPercent !== prev.minimumEarnedPercent)  diff.minimumEarnedPercent = policy.minimumEarnedPercent
  if (policy.hasFilings !== prev.hasFilings)    diff.hasFilings = policy.hasFilings
  if (policy.auditablePolicy !== prev.auditablePolicy)     diff.auditablePolicy = policy.auditablePolicy
  if (policy.hasShortRateTerms !== prev.hasShortRateTerms) diff.hasShortRateTerms = policy.hasShortRateTerms

  try {
    isLoading.value = true
    const res = await policyStore.updatePolicies(diff)
    if (res.status !== 200) throw new Error('Failed to update')

    policy.fees.forEach(fee => {
      switch (fee.feeTypeName) {
        case 'Broker Fee':       fee.feeAmount = policy.brokerFee; break
        case 'Policy Fee':       fee.feeAmount = policy.policyFee; break
        case 'Tax or Stamp Fee': fee.feeAmount = policy.taxes;     break
      }
    })

    toastStore.showToastNotification('Success', 'Policy updated!')
    editingIndex.value = null
    lastEditedPolicy.value = policy
  } catch (e) {
    Object.assign(policy, prev)  // revert if there is an error
    toastStore.showToastNotification('Error', e.message, 'error')
  } finally {
    isLoading.value = false
  }
}

const editPolicydata = (policy) => {
  const brokerFee = policy.fees.find(fee => fee.feeTypeName === 'Broker Fee');
  policy.brokerFee = brokerFee ? brokerFee.feeAmount : '';

  const policyFee = policy.fees.find(fee => fee.feeTypeName === 'Policy Fee');
  policy.policyFee = policyFee ? policyFee.feeAmount : '';

  const taxFee = policy.fees.find(fee => fee.feeTypeName === 'Tax or Stamp Fee');
  policy.taxes = taxFee ? taxFee.feeAmount : '';

};

const num = v => Number.parseFloat(v ?? 0).toFixed(2) * 1
const normalizePolicy = (p) => ({
  policyUid: p.policyUid,
  lineOfBusinessUid: p.lineOfBusiness?.uid ?? null,
  carrierUid:        p.carrier?.uid ?? null,
  intermediaryUid:   p.intermediary?.uid ?? null,
  premium:           num(p.premium),
  effectiveDateTs:   p.effectiveDate ? new Date(p.effectiveDate).setHours(0,0,0,0) : null,
  expirationDateTs:  p.expirationDate ? new Date(p.expirationDate).setHours(0,0,0,0) : null,

  ...p,
  brokerFee: p.fees.find(f => f.feeTypeName === 'Broker Fee')?.feeAmount ?? 0,
  policyFee: p.fees.find(f => f.feeTypeName === 'Policy Fee')?.feeAmount ?? 0,
  taxes: p.fees.find(f => f.feeTypeName === 'Tax or Stamp Fee')?.feeAmount ?? 0,
})

// Fields that really trigger re-quotation
const REQUOTE_KEYS = new Set([
  'lineOfBusinessUid','carrierUid','intermediaryUid',
  'premium','effectiveDateTs','expirationDateTs',
  'brokerFee', 'policyFee', 'taxes'
])
// Contains the names of the fields that should trigger a new quote if they change
const changedForRequote = (curr, prev) =>
  [...REQUOTE_KEYS].some(k => curr[k] !== prev[k])

// Initialize broker fees for all policies
props.policies.forEach(policy => editPolicydata(policy));

lastRequoteSnapshot.value = props.policies.map(p => normalizePolicy(p))
</script>

<style scoped>
  .card-body {
    max-height: 550px;
    overflow-y: auto;  
  }

  .edit-button-wrapper {
    position: relative;
    display: inline-block;
  }

  .edit-button-wrapper:hover .custom-tooltip {
    opacity: 1;
    visibility: visible;
  }

  .custom-tooltip {
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    background-color: #A5C1C4;
    color: black;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 12px;
    white-space: nowrap;
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.3s, visibility 0.3s;
    z-index: 1000;
    margin-top: 5px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }

  .custom-tooltip::after {
    content: '';
    position: absolute;
    top: -5px;
    left: 50%;
    transform: translateX(-50%);
    border: 5px solid transparent;
    border-top-color: #A5C1C4;
  }

  .tooltip-fixed {
  position: fixed;
  z-index: 9999;
  background-color: #FFCC00;
  color: #333;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  white-space: nowrap;
  pointer-events: none;
}

.tooltip-fixed::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border-width: 5px;
  border-style: solid;
  border-color: #FFCC00 transparent transparent transparent;
}
</style>