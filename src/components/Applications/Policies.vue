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
              <CListGroupItem><strong>Carrier:</strong> {{ policy.carrier ? policy.carrier : 'N/A' }}</CListGroupItem>
              <CListGroupItem><strong>Premium:</strong> ${{ typeof policy.premium === 'number' ? policy.premium.toFixed(2) : policy.premium }}</CListGroupItem>
              <CListGroupItem><strong>policy Term:</strong> {{ policy.policyTerm }}</CListGroupItem>
              <CListGroupItem><strong>policy Term Unit:</strong> {{ policy.policyTermUnit }}</CListGroupItem>
              <CListGroupItem><strong>Short Rate Terms:</strong> {{ policy.hasShortRateTerms }}</CListGroupItem>
              <CListGroupItem><strong>has Filings:</strong> {{ policy.hasFilings }}</CListGroupItem>
              <CListGroupItem><strong>auditablePolicy:</strong> {{ policy.auditablePolicy }}</CListGroupItem>
              <CListGroupItem><strong>Effective Date:</strong> {{ new Date(policy.effectiveDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) }}</CListGroupItem>
              <CListGroupItem><strong>Expiration Date:</strong> {{ new Date(policy.expirationDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) }}</CListGroupItem>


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
const props = defineProps({
  policies: {
    type: Array,
    required: true,
  },
});
</script>
