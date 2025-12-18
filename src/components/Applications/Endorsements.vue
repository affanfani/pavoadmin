<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue';
import { formatCurrency, useAutoCommaCurrency } from '@/utils/format';
import { findLOB } from '../../utils/arraySort';
import { useApplicationStore } from '../../stores/applicationStore';
import { useLineOfBusinessStore } from '../../stores/lineOfBusinessStore';
import GenericLoader from '../Loader/GenericLoader.vue';
import { CCollapse, CButton, CCard, CCardBody, CListGroup, CListGroupItem } from '@coreui/vue-pro'
import '@coreui/coreui-pro/dist/css/coreui.min.css'
import 'bootstrap/dist/css/bootstrap.min.css'


const lobStore = useLineOfBusinessStore()
const applicationStore = useApplicationStore();
const props = defineProps({
  endorsements: {
    type: Array,
    required: true,
  },
  policies: {
    type: Array,
    required: true
  },
  appId: {
    type: String,
    required: true
  },
  status: {
    type: String,
    required: true
  }
});
// Change the value of a Boolean element within the array 
// to display or hide the collapsible content
const toggle = (index: number) => {
  open.value[index] = !open.value[index]
}

// Map endorsement data
const groupedEndorsements = computed(() => {
  return props.endorsements.map(e => ({
    endorsementUid: e.endorsementUid,
    effectiveDate: e.effectiveDate,
    expirationDate: e.expirationDate,
    premium: e.premium,
    minimumEarnedPercent: e.minimumEarnedPercent,
    daysToCancel: e.daysToCancel,
    auditablePolicy: e.auditablePolicy,
    hasFilings: e.hasFilings,
    hasShortRateTerms: e.hasShortRateTerms,
    carrier: e.carrier,
    lineOfBusiness: e.lineOfBusiness,
    intermediary: e.intermediary,
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
    fees: e.fees ?? [],   
    policies: e.policies ?? [],
    quoteNumber: e.quoteNumber
  }))  
});

const open = ref<boolean[]> ([])

watch(groupedEndorsements, (newVal) => {
  open.value = newVal.map(() => false)
}, { immediate: true })

watch(
  () => props.appId,
  (newVal) => {
    console.log("watch - appId in Endorsements changed to:", newVal);
  },
  { immediate: true }
);

const emit = defineEmits(['endorsements-update']);
const showModel = ref(false)
const isLoading = ref(false)
const excludeStatuses = ["activated", "latePayment", "intentToCancel"]
const endorsementData = ref({
  lob_uid: '',
  effective_date: '',
  premium: null,
  description: '',
  fees: {
    taxStampFee: null,
    policyFee: null,
    brokerFee: null
  }
})


const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'UTC',
  }).replace(',', '');
};

const formatDateTime = (dateTime) => {
  return new Date(dateTime).toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).replace(',', '');
};

const getFee = (fees, type) => {
  const fee = fees.find((f) => f.feeTypeName === type);
  return fee ? formatCurrency(fee.feeAmount) : 'N/A';
};

// fetch lobs
const lineOfBusiness = computed(
  () => lobStore.getLobs
);

// Get only the LOBs available in the list of policies
const applicationLOBs = props.policies.map((policy) => policy.lineOfBusiness?.uid);

// create endorsements
const createEndorsements = async () => {
  if (
    endorsementData.value.lob_uid &&
    endorsementData.value.effective_date &&
    endorsementData.value.premium !== null
  ) {
    try {
      isLoading.value = true
      await applicationStore.createEndorsement(props.appId, endorsementData.value);
    } catch (err) {
      console.error("Failed to create endorsement:", err);
    }finally{
      // Reset the form data
      endorsementData.value = {
        lob_uid: '',
        effective_date: '',
        premium: null,
        description: '',
        fees: {
          taxStampFee: 0.0,
          policyFee: 0.0,
          brokerFee: 0.0,
        }
      };
    }
    isLoading.value = false
    showModel.value = false;
    await nextTick();
    emit('endorsements-update')
  } else {
    console.warn("Please fill all required fields.");
  }
};

// Use composable currency formatters
const { rawValue: premiumRaw, formattedValue: premiumFormatted, onInput: onPremiumInput, onKeyDown: onPremiumKeydown } = useAutoCommaCurrency()
const { rawValue: taxRaw, formattedValue: taxFormatted, onInput: onTaxInput, onKeyDown: onTaxKeydown } = useAutoCommaCurrency()
const { rawValue: policyFeeRaw, formattedValue: policyFeeFormatted, onInput: onPolicyInput, onKeyDown: onPolicyKeydown } = useAutoCommaCurrency()
const { rawValue: brokerFeeRaw, formattedValue: brokerFeeFormatted, onInput: onBrokerInput, onKeyDown: onBrokerKeydown } = useAutoCommaCurrency()

// Sync to endorsementData
watch(premiumRaw, val => endorsementData.value.premium = val)
watch(taxRaw, val => endorsementData.value.fees.taxStampFee = val)
watch(policyFeeRaw, val => endorsementData.value.fees.policyFee = val)
watch(brokerFeeRaw, val => endorsementData.value.fees.brokerFee = val)
</script>

<template v-if="endorsements && endorsements.length > 0">
  <CButton type="submit" class="btn btn-info my-2" @click="showModel = true">Add Endorsement</CButton>
  <CContainer>
    <CRow v-if="groupedEndorsements && groupedEndorsements.length">    
      <CCol v-for="(endorsement, index) in groupedEndorsements" :key="endorsement.endorsementUid" xs="12" md="12" lg="12" class="mb-4">          
        <CCard>
          <CCardHeader class="text-primary d-flex justify-content-between align-items-center">
            <strong>Endorsement # {{ index + 1 }} - QN: {{ endorsement.quoteNumber }}</strong>
            <CButton color="transparent" size="sm" class="border-0 shadow-none p-0 arrow-btn" @click="toggle(index)">
              <span v-if="open[index]">▲</span>
              <span v-else>▼</span>
            </CButton>
          </CCardHeader>          
        </CCard>
            
        <CCollapse :visible="open[index]">
          <CCard class="mt-2">
            <CCardBody>
              <CRow>
                <CCol v-for="(policy, pIndex) in endorsement.policies" :key="policy.policyUid" xs="12" sm="6" lg="4" class="mb-3">
                  <CCard>
                    <CCardHeader class="bg-primary text-white">
                      <strong>Policy # {{ pIndex + 1 }}</strong>
                    </CCardHeader>
                    <CCardBody>  
                      <CListGroup flush>
                        <CListGroupItem><strong>Policy ID:</strong> {{ policy.policyUid || 'N/A' }}</CListGroupItem>
                        <CListGroupItem><strong>Line of Business:</strong> {{ policy.lineOfBusiness.name }}</CListGroupItem>
                        <CListGroupItem><strong>Carrier:</strong> {{ policy.carrier.name }}</CListGroupItem>
                        <CListGroupItem><strong>Wholesaler/GA:</strong> {{ policy.intermediary.name }}</CListGroupItem>
                        <CListGroupItem><strong>Effective Date:</strong> {{ formatDate(policy.effectiveDate) }}
                        </CListGroupItem>
                        <CListGroupItem><strong>Expiration Date:</strong> {{ formatDate(policy.expirationDate) }}
                        </CListGroupItem>
                        <CListGroupItem><strong>Premium:</strong> {{ formatCurrency(policy.premium) }}</CListGroupItem>
                        <CListGroupItem><strong>Taxes:</strong> {{ getFee(policy.fees, 'Tax or Stamp Fee') }}
                        </CListGroupItem>
                        <CListGroupItem><strong>Policy Fee:</strong> {{ getFee(policy.fees, 'Policy Fee') }}</CListGroupItem>
                        <CListGroupItem><strong>Broker Fee:</strong> {{ getFee(policy.fees, 'Broker Fee') }}</CListGroupItem>
                        <CListGroupItem><strong>Days to Cancel:</strong> {{ policy.daysToCancel }}</CListGroupItem>
                        <CListGroupItem><strong>Minimum Earned Percent:</strong> {{ policy.minimumEarnedPercent }}%
                        </CListGroupItem>
                        <CListGroupItem><strong>Short Rate Terms:</strong>
                          <CBadge class="mx-2" :color="endorsement.hasShortRateTerms ? 'success' : 'danger'">
                            {{ policy.hasShortRateTerms ? '✓' : '✗' }}
                          </CBadge>
                        </CListGroupItem>
                        <CListGroupItem><strong>Has Filings:</strong>
                          <CBadge class="mx-2" :color="policy.hasFilings ? 'success' : 'danger'">
                            {{ policy.hasFilings ? '✓' : '✗' }}
                          </CBadge>
                        </CListGroupItem>
                        <CListGroupItem><strong>Auditable Policy:</strong>
                          <CBadge class="mx-2" :color="policy.auditablePolicy ? 'success' : 'danger'">
                            {{ policy.auditablePolicy ? '✓' : '✗' }}
                          </CBadge>
                        </CListGroupItem>
                      </CListGroup> 
                    </CCardBody>
                    <CCardFooter>
                      <p><strong>Created At:</strong> {{ formatDateTime(policy.createdAt) }}</p>
                      <p><strong>Updated At:</strong> {{ policy.updatedAt ? formatDateTime(policy.updatedAt) : 'N/A' }}
                      </p>
                    </CCardFooter>
                  </CCard>
                </CCol>
              </CRow>  
            </CCardBody>
          </CCard>
        </CCollapse>
      </CCol>
    </CRow>

    <CRow v-else>
      <CCol>
        <CAlert color="info">No endorsements available</CAlert>
      </CCol>
    </CRow>
  </CContainer>

  <CModal alignment="center" backdrop="static" :visible="showModel" @close="() => { showModel = false }">
    <CModalHeader>
      <CModalTitle>New Endorsement</CModalTitle>
    </CModalHeader>

    <CModalBody>
      <template v-if="isLoading">
        <GenericLoader />
      </template>
      <template v-else-if="excludeStatuses.includes(props.status)">
        <!-- Line of Business -->
        <div class="mb-2 d-flex align-items-center">
          <CFormLabel class="me-2 mb-0" style="min-width: 150px;">Line of Business:</CFormLabel>
          <CFormSelect v-model="endorsementData.lob_uid">
            <option value="">Select Line of Business</option>
            <option v-for="lobUid in applicationLOBs" :key="lobUid" :value="lobUid">
              {{ findLOB(lineOfBusiness, lobUid) }}
            </option>
          </CFormSelect>
        </div>

        <!-- Effective Date -->
        <div class="mb-2 d-flex align-items-center">
          <CFormLabel class="me-2 mb-0" style="min-width: 150px;">Effective Date:</CFormLabel>
          <CFormInput v-model="endorsementData.effective_date" type="date" />
        </div>

        <!-- Premium -->
        <div class="mb-2 d-flex align-items-center">
          <CFormLabel class="me-2 mb-0" style="min-width: 150px;">Premium:</CFormLabel>
          <CFormInput :value="premiumFormatted" @input="onPremiumInput" @keydown="onPremiumKeydown"
            placeholder="Enter premium" />
        </div>

        <!-- Taxes -->
        <div class="mb-2 d-flex align-items-center">
          <CFormLabel class="me-2 mb-0" style="min-width: 150px;">Taxes:</CFormLabel>
          <CFormInput :value="taxFormatted" @input="onTaxInput" @keydown="onTaxKeydown" placeholder="Enter taxes" />
        </div>

        <!-- Policy Fee -->
        <div class="mb-2 d-flex align-items-center">
          <CFormLabel class="me-2 mb-0" style="min-width: 150px;">Policy Fee:</CFormLabel>
          <CFormInput :value="policyFeeFormatted" @input="onPolicyInput" @keydown="onPolicyKeydown"
            placeholder="Enter policy fee" />
        </div>

        <!-- Broker Fee -->
        <div class="mb-2 d-flex align-items-center">
          <CFormLabel class="me-2 mb-0" style="min-width: 150px;">Broker Fee:</CFormLabel>
          <CFormInput :value="brokerFeeFormatted" @input="onBrokerInput" @keydown="onBrokerKeydown"
            placeholder="Enter broker fee" />
        </div>

        <!-- Description -->
        <div class="mb-2 d-flex align-items-center">
          <CFormLabel class="me-2 mb-0" style="min-width: 150px;">Description:</CFormLabel>
          <CFormInput v-model="endorsementData.description" type="text" />
        </div>
      </template>

      <template v-else>
        <p>Application is not Activated. So Endorsement cannot be Created</p>
      </template>
    </CModalBody>

    <CModalFooter>
      <CButton color="info" @click="() => { showModel = false }">Close</CButton>
      <CButton color="primary" @click="createEndorsements"
        :disabled="!excludeStatuses.includes(props.status) || isLoading">
        Add Endorsement
      </CButton>
    </CModalFooter>
  </CModal>
</template>

<style>
.arrow-btn span {
  color: rgba(var(--cui-primary-rgb), var(--cui-text-opacity)) !important;
  font-size: 1rem;
  font-weight: bold;
}

.arrow-btn {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
}

.arrow-btn:focus,
.arrow-btn:active {
  outline: none !important;
  box-shadow: none !important;
}
</style>