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
            <CButton color="light" size="sm" v-if="!isEditing" @click="startEditing(policy)" disabled>Edit</CButton>
            <div v-else>
              <CButton color="success" size="sm" class="me-2" @click="saveChanges">
                Save
              </CButton>
              <CButton color="danger" size="sm" @click="cancelEditing">
                Cancel
              </CButton>
              </div>
            </CCardHeader>
          <CCardBody>
            <CListGroup v-if="!isEditing">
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
                <strong>Broker Fee:</strong>
                <CInputGroup>
                  <CInputGroupText>$</CInputGroupText>
                  <CFormInput v-model.number="policy.brokerFee" type="number" min="0" step="0.01" />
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
                <strong>Taxes:</strong>
                <CInputGroup>
                  <CInputGroupText>$</CInputGroupText>
                  <CFormInput v-model.number="policy.taxes" type="number" min="0" step="0.01" />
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
import { ref, onBeforeMount} from "vue";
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


const startEditing = (value) => {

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

const cancelEditing = () => {
  isEditing.value = false;
  props.policies.forEach((policy) => {
    policy.lineOfBusiness = policiesValue.value.lineOfBusiness;
    policy.carrier = policiesValue.value.carrier;
    policy.intermediary = policiesValue.value.intermediary;
    policy.premium = policiesValue.value.premium;
    policy.brokerFee = policiesValue.value.brokerFee;
    policy.policyFee = policiesValue.value.policyFee;
    policy.taxes = policiesValue.value.taxes;
  });

};

const saveChanges = async () => {

  const differences = {};

  props.policies.forEach((policy) => {
    differences.policyUid = policy.policyUid;
    if (policy.lineOfBusiness !== policiesValue.value.lineOfBusiness) {
      differences.lineOfBusinessUid = policy.lineOfBusiness.uid;
    }
    if (policy.carrier !== policiesValue.value.carrier) {
      differences.carrierUid = policy.carrier.uid ;
    }
    if (policy.intermediary !== policiesValue.value.intermediary) {
      differences.intermediaryUid = policy.intermediary.uid;
    }
    if (policy.premium !== policiesValue.value.premium) {
      differences.premium = policy.premium;
    }
    if (policy.brokerFee !== policiesValue.value.brokerFee) {
      differences.brokerFee = policy.brokerFee;
    }
    if (policy.policyFee !== policiesValue.value.policyFee) {
      differences.policyFee = policy.policyFee;
    }
    if (policy.taxes !== policiesValue.value.taxes) {
      differences.taxStampFee = policy.taxes;
    }

  });


  try {
    isLoading.value = true;
    const response =  await policyStore.updatePolicies(differences);
    
    if (response.status === 200) {
      toastStore.showToastNotification("Success", "The policy info has been updated successfully!");
      isLoading.value = false;
      isEditing.value = false;

      props.policies.forEach(policy => {
      policy.fees.forEach(fee => {
        if (fee.feeTypeName === "Broker Fee") {
          fee.feeAmount = policy.brokerFee;
        }
        if (fee.feeTypeName === "Policy Fee") {
          fee.feeAmount = policy.policyFee;
        }
        if (fee.feeTypeName === "Tax or Stamp Fee") {
          fee.feeAmount = policy.taxes;
        }
      });

     });

    } else {
      isLoading.value = false;
      throw new Error("Failed to update status");
    }
  } catch (error) {
    isLoading.value = false;
    toastStore.showToastNotification("Error", error.message || "Failed to update the status", "error");
  }



};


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
