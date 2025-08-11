<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { formatCurrency, useAutoCommaCurrency } from '@/utils/format';
import { findLOB } from '../../utils/arraySort';
import { useApplicationStore } from '../../stores/applicationStore';
import { useLineOfBusinessStore } from '../../stores/lineOfBusinessStore';
import GenericLoader from '../Loader/GenericLoader.vue';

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

<template>
  <CButton type="submit" class="btn btn-info my-2" @click="showModel = true">Add Endorsement</CButton>
  <CContainer>
    <CRow v-if="endorsements && endorsements.length">
      <CCol v-for="(endorsement, index) in endorsements" :key="endorsement.endorsementUid" xs="12" md="6" lg="4"
        class="mb-4">
        <CCard>
          <CCardHeader class="bg-primary text-white">
            <strong>Endorsement #{{ index + 1 }}</strong>
          </CCardHeader>
          <CCardBody>
            <CListGroup>
              <CListGroupItem><strong>Policy ID:</strong> {{ endorsement.policyUid }}</CListGroupItem>
              <CListGroupItem><strong>Line of Business:</strong> {{ endorsement.lineOfBusinessName }}</CListGroupItem>
              <CListGroupItem><strong>Carrier:</strong> {{ endorsement.carrierName }}</CListGroupItem>
              <CListGroupItem><strong>Wholesaler/GA:</strong> {{ endorsement.intermediaryName }}</CListGroupItem>
              <CListGroupItem><strong>Effective Date:</strong> {{ formatDate(endorsement.effectiveDate) }}
              </CListGroupItem>
              <CListGroupItem><strong>Expiration Date:</strong> {{ formatDate(endorsement.expirationDate) }}
              </CListGroupItem>
              <CListGroupItem><strong>Premium:</strong> {{ formatCurrency(endorsement.premium) }}</CListGroupItem>
              <CListGroupItem><strong>Taxes:</strong> {{ getFee(endorsement.fees, 'Tax or Stamp Fee') }}
              </CListGroupItem>
              <CListGroupItem><strong>Policy Fee:</strong> {{ getFee(endorsement.fees, 'Policy Fee') }}</CListGroupItem>
              <CListGroupItem><strong>Broker Fee:</strong> {{ getFee(endorsement.fees, 'Broker Fee') }}</CListGroupItem>
              <CListGroupItem><strong>Days to Cancel:</strong> {{ endorsement.daysToCancel }}</CListGroupItem>
              <CListGroupItem><strong>Minimum Earned Percent:</strong> {{ endorsement.minimumEarnedPercent }}%
              </CListGroupItem>
              <CListGroupItem><strong>Short Rate Terms:</strong>
                <CBadge class="mx-2" :color="endorsement.hasShortRateTerms ? 'success' : 'danger'">
                  {{ endorsement.hasShortRateTerms ? '✓' : '✗' }}
                </CBadge>
              </CListGroupItem>
              <CListGroupItem><strong>Has Filings:</strong>
                <CBadge class="mx-2" :color="endorsement.hasFilings ? 'success' : 'danger'">
                  {{ endorsement.hasFilings ? '✓' : '✗' }}
                </CBadge>
              </CListGroupItem>
              <CListGroupItem><strong>Auditable Policy:</strong>
                <CBadge class="mx-2" :color="endorsement.auditablePolicy ? 'success' : 'danger'">
                  {{ endorsement.auditablePolicy ? '✓' : '✗' }}
                </CBadge>
              </CListGroupItem>
            </CListGroup>
          </CCardBody>
          <CCardFooter>
            <p><strong>Created At:</strong> {{ formatDateTime(endorsement.createdAt) }}</p>
            <p><strong>Updated At:</strong> {{ endorsement.updatedAt ? formatDateTime(endorsement.updatedAt) : 'N/A' }}
            </p>
          </CCardFooter>
        </CCard>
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
            <option v-for="lobUid in lineOfBusiness" :key="lobUid.uid" :value="lobUid.uid">
              {{ findLOB(lineOfBusiness, lobUid.uid) }}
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
