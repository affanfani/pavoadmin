<template>
    <CContainer>
      <CRow v-if="endorsements && endorsements.length">
        <CCol
          v-for="(endorsement, index) in endorsements"
          :key="endorsement.endorsementUid"
          xs="12"
          md="6"
          lg="4"
          class="mb-4"
        >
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
                <CListGroupItem><strong>Effective Date:</strong> {{ formatDate(endorsement.effectiveDate) }}</CListGroupItem>
                <CListGroupItem><strong>Expiration Date:</strong> {{ formatDate(endorsement.expirationDate) }}</CListGroupItem>
                <CListGroupItem><strong>Premium:</strong> {{ formatCurrency(endorsement.premium) }}</CListGroupItem>
                <CListGroupItem><strong>Taxes:</strong> {{ getFee(endorsement.fees, 'Tax or Stamp Fee') }}</CListGroupItem>
                <CListGroupItem><strong>Policy Fee:</strong> {{ getFee(endorsement.fees, 'Policy Fee') }}</CListGroupItem>
                <CListGroupItem><strong>Broker Fee:</strong> {{ getFee(endorsement.fees, 'Broker Fee') }}</CListGroupItem>
                <CListGroupItem><strong>Days to Cancel:</strong> {{ endorsement.daysToCancel }}</CListGroupItem>
                <CListGroupItem><strong>Minimum Earned Percent:</strong> {{ endorsement.minimumEarnedPercent }}%</CListGroupItem>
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
              <p><strong>Updated At:</strong> {{ endorsement.updatedAt ? formatDateTime(endorsement.updatedAt) : 'N/A' }}</p>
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
  </template>
  
  <script setup>
  import { formatCurrency } from '@/utils/format';
  
  const props = defineProps({
    endorsements: {
      type: Array,
      required: true,
    },
  });
  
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
  </script>
  