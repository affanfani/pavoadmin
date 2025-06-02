<!-- Policies.vue -->
<template>
<CContainer v-if="isLoading">
  <UpdateLoading/>
</CContainer>

  <CContainer v-else>
    <CRow v-if="policies && policies.length">
      <CCol v-for="(policy, index) in policies" :key="index" xs="12" md="6" lg="4" class="mb-4">
        <CCard>
            <CCardHeader class="bg-primary text-white d-flex justify-content-between align-items-center">
            <strong>Policy #{{ index + 1 }}</strong>
            <template v-if="editingIndex !== index">
              <CButton color="light" size="sm" @click="startEditing(policy, index)">Edit</CButton>
            </template>
            <template v-else >
              <CButtonGroup size="sm" class="gap-2">
              <CButton color="success"  @click="saveChanges(index)">Save</CButton>
              <CButton color="danger"   @click="cancelEditing(index)">Cancel</CButton>
            </CButtonGroup>
            </template>
            



            </CCardHeader>
          <CCardBody>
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
import { ref, onBeforeMount, reactive} from "vue";
import { useCarrierStore } from "@/stores/carriers";
import { useWholesalersGAsStore } from "@/stores/Wholesalers-GAs";
import { useLineOfBusinessStore } from "@/stores/lineOfBusinessStore";
import { usePolicyStore } from "@/stores/policyStore";
import { useToastStore } from "../../stores/toastStore";
import UpdateLoading from "../../components/Loader/UpdateLoading.vue";


const props = defineProps({
  policies: {
    type: Array,
    required: true,
  },
});

const toastStore = useToastStore();
const policyStore = usePolicyStore();
const carriersStore = useCarrierStore();
const wholesalersGAsStore = useWholesalersGAsStore();
const lobStore = useLineOfBusinessStore();
const filteredCarriers = ref([]);
const filteredWholesalers = ref([]);
const filteredLobs = ref([]);
const isEditing = ref(false);
const policiesValue = ref({});
const isLoading = ref(false);


const editingIndex = ref(null)     // ① cuál tarjeta está en modo edición
const originalPolicyBackup  = ref(null) 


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


const startEditing = (policy, idx) => {

  editingIndex.value = idx
  originalPolicyBackup.value = JSON.parse(JSON.stringify(policy)) //

  props.policies.forEach((policy) => {
    policiesValue.value.lineOfBusiness = policy.lineOfBusiness;
    policiesValue.value.carrier = policy.carrier;
    policiesValue.value.intermediary = policy.intermediary;
    policiesValue.value.premium = policy.premium;
    policiesValue.value.brokerFee = policy.brokerFee;
    policiesValue.value.policyFee = policy.policyFee;
    policiesValue.value.taxes = policy.taxes;

  });
  
  isEditing.value = true;
};

const cancelEditing = (idx) => {
  // restaurar la copia y salir de modo edición
  Object.assign(props.policies[idx], originalPolicyBackup.value)
  editingIndex.value = null

};

async function saveChanges (idx) {
  const policy     = props.policies[idx]
  const prev       = originalPolicyBackup.value
  const diff       = { policyUid: policy.policyUid }

  // solo mandamos campos que cambiaron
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
  } catch (e) {
    Object.assign(policy, prev)          // revertir si hay error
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

// Initialize broker fees for all policies
props.policies.forEach(policy => editPolicydata(policy));
</script>
