<!-- Policies.vue -->
<template>
  <CContainer>
    <CRow v-if="policies && policies.length">
      <CCol v-for="(policy, index) in policies" :key="index" xs="12" md="6" lg="4" class="mb-4">
        <CCard>
          <CCardHeader>
            <strong>Policy #{{ index + 1 }}</strong>
          </CCardHeader>
          <CCardBody>
            <CListGroup>
              <CListGroupItem><strong>Line of Business:</strong> {{ policy.lineOfBusiness.name }}</CListGroupItem>
              <CListGroupItem><strong>Carrier:</strong> {{ policy.carrier ? policy.carrier.name : 'N/A' }}</CListGroupItem>
              <CListGroupItem><strong>Wholesaler/GA:</strong> {{ policy.intermediary.name }}</CListGroupItem>
              <CListGroupItem><strong>Effective Date:</strong> {{ new Date(policy.effectiveDate).toLocaleString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit'}).replace(',', '') }}</CListGroupItem>
              <CListGroupItem><strong>Expiration Date:</strong> {{ new Date(policy.expirationDate).toLocaleString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(',', '') }}</CListGroupItem>
              <CListGroupItem><strong>Premium:</strong> {{ formatCurrency(policy.premium) }}</CListGroupItem>
              <CListGroupItem><strong>Taxes:</strong> {{ formatCurrency(policy.fees.find(fee => fee.feeTypeName === 'Tax or Stamp Fee') ? policy.fees.find(fee => fee.feeTypeName === 'Tax or Stamp Fee').feeAmount : 'N/A') }} </CListGroupItem>
              <CListGroupItem><strong>Policy Fee:</strong> {{ formatCurrency(policy.fees.find(fee => fee.feeTypeName === 'Policy Fee') ? policy.fees.find(fee => fee.feeTypeName === 'Policy Fee').feeAmount : 'N/A') }} </CListGroupItem>
              <CListGroupItem><strong>Broker Fee:</strong> {{ formatCurrency(policy.fees.find(fee => fee.feeTypeName === 'Broker Fee') ? policy.fees.find(fee => fee.feeTypeName === 'Broker Fee').feeAmount : 'N/A') }} </CListGroupItem>
              <CListGroupItem><strong>Days to Cancel:</strong> {{ policy.daysToCancel}}</CListGroupItem>
              <CListGroupItem><strong>Minimum Earned Percent :</strong> {{policy.minimumEarnedPercent}} </CListGroupItem>
              <CListGroupItem><strong>Short Rate Terms:</strong> {{ policy.hasShortRateTerms  }} <CBadge class="mx-2" :color="policy.hasShortRateTerms ? 'success' : 'danger'">{{ policy.hasShortRateTerms ? '✓' : '✗' }}</CBadge></CListGroupItem>
              <CListGroupItem><strong>has Filings:</strong> {{ policy.hasFilings }}<CBadge class="mx-2" :color="policy.hasFilings ? 'success' : 'danger'">{{ policy.hasFilings ? '✓' : '✗' }}</CBadge></CListGroupItem>
              <CListGroupItem><strong>auditable Policy:</strong> {{ policy.auditablePolicy }} <CBadge class="mx-2" :color="policy.auditablePolicy ? 'success' : 'danger'">{{ policy.auditablePolicy ? '✓' : '✗' }}</CBadge></CListGroupItem>
              <CListGroupItem v-if="policy.policyNumber !== 'TBD'"><strong>Policy Number:</strong> {{ policy.policyNumber }}</CListGroupItem>
            </CListGroup>
          </CCardBody>
          <CCardFooter class="">
              <p><strong>Created At:</strong> {{new  Date(policy.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: true }).replace(',', '') }}</p>
              <p><strong>Updated At:</strong> {{ policy.updatedAt ? new Date(policy.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: true }).replace(',', '') : 'N/A' }}</p>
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
import { formatCurrency } from "@/utils/format";
const props = defineProps({
  policies: {
    type: Array,
    required: true,
  },
});
</script>
