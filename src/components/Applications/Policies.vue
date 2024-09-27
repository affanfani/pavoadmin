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
              <CListGroupItem><strong>Policy Number:</strong> {{ policy.policyNumber? policy.policyNumber : 'N/A' }}</CListGroupItem>
              <CListGroupItem><strong>Carrier:</strong> {{ policy.carrier ? policy.carrier.name : 'N/A' }}</CListGroupItem>
              <CListGroupItem><strong>Premium:</strong> {{ formatCurrency(policy.premium) }}</CListGroupItem>
              <CListGroupItem><strong>policy Term:</strong> {{ policy.policyTerm }}</CListGroupItem>
              <CListGroupItem><strong>policy Term Unit:</strong> {{ policy.policyTermUnit }}</CListGroupItem>
              <CListGroupItem><strong>Short Rate Terms:</strong> {{ policy.hasShortRateTerms }}</CListGroupItem>
              <CListGroupItem><strong>has Filings:</strong> {{ policy.hasFilings }}</CListGroupItem>
              <CListGroupItem><strong>auditablePolicy:</strong> {{ policy.auditablePolicy }}</CListGroupItem>
              <CListGroupItem><strong>Wholesaler/GA:</strong> {{ policy.intermediary.name }}</CListGroupItem>
              <CListGroupItem><strong>Line of Business:</strong> {{ policy.lineOfBusiness.name }}</CListGroupItem>
              <CListGroupItem><strong>Effective Date:</strong> {{ new Date(policy.effectiveDate).toLocaleString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', '') }}</CListGroupItem>
              <CListGroupItem><strong>Expiration Date:</strong> {{ new Date(policy.expirationDate).toLocaleString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', '') }}</CListGroupItem>
            </CListGroup>
          </CCardBody>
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
