<template>
  <CContainer>
    <CRow v-if="quotes && quotes.length">
      <template v-for="status in ['accepted', 'selected', 'created']">
        <CCol
          v-for="(quote, index) in filteredQuotes(status)"
          :key="quote.quoteId"
          xs="12"
          md="6"
          lg="4"
          class="mb-4"
        >
          <CCard>
            <CCardHeader class="d-flex justify-content-between">
              <strong>Quote #{{ getQuoteNumber(status, index) }}</strong>
              <strong>{{ quote.provider?.name }}</strong>
            </CCardHeader>
            <CCardBody>
              <CListGroup>
                <CListGroupItem
                  ><strong>Quote Number:</strong> {{ JSON.parse(quote.externalIdentifiers.replace(/'/g, '"')).QuoteNumber }}</CListGroupItem
                >
                <!-- Status with Badge -->
                <CListGroupItem>
                  <strong>Status:</strong>
                  <CBadge class="ms-2" :color="getBadgeColor(quote.status)">
                    {{ quote.status }}
                  </CBadge>
                </CListGroupItem>
                <CListGroupItem
                  ><strong>Amount Financed:</strong> {{
                    formatCurrency(quote.amountFinanced)
                  }}</CListGroupItem
                >
                <CListGroupItem
                  ><strong>APR:</strong>
                  {{ quote.apr ? quote.apr + "%" : "N/A" }}</CListGroupItem
                >
                
                <CListGroupItem
                  ><strong>Finance Charge:</strong> {{
                    formatCurrency(quote.financeCharge)
                  }}</CListGroupItem
                >
                <CListGroupItem
                  ><strong>Due at Signing:</strong> {{
                    formatCurrency(quote.dueAtSigning)
                  }}</CListGroupItem
                >
                <CListGroupItem>
                  <strong>First Payment Due:</strong>
                  {{
                    quote.firstPaymentDue
                      ? new Date(quote.firstPaymentDue).toLocaleString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "2-digit",
                            day: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: false
                          }
                        ).replace(',', '')
                      : "N/A"
                  }}
                </CListGroupItem>
                <CListGroupItem
                  ><strong>Number of Payments:</strong>
                  {{ quote.numberOfPayments }}</CListGroupItem
                >
                <CListGroupItem
                  ><strong>Payment Amount:</strong> {{
                    formatCurrency(quote.paymentAmount)
                  }}</CListGroupItem
                >
              </CListGroup>
            </CCardBody>
            <CCardFooter class="d-flex justify-content-between">
              <CButton
                :href="isValidUrl(quote.quoteUrl) ? quote.quoteUrl : null"
                target="_blank"
                color="primary"
                :disabled="!isValidUrl(quote.quoteUrl)"
              >
                View Quote
              </CButton>
              <span><strong>ID:</strong> {{ quote.quoteId }}</span>
            </CCardFooter>
          </CCard>
        </CCol>
      </template>
    </CRow>
    <CRow v-else>
      <CCol>
        <CAlert color="info">No quotes available</CAlert>
      </CCol>
    </CRow>
  </CContainer>
</template>

<script setup>
import { formatCurrency } from "@/utils/format";
const props = defineProps({
  quotes: {
    type: Array,
    required: true,
  },
});

// Function to check if the quoteUrl is valid
const isValidUrl = (url) => {
  return (
    url &&
    url.trim() !== "" &&
    !url.includes("Not allowed to view this Agreement")
  );
};

const getBadgeColor = (status) => {
  switch (status) {
    case "created":
      return "warning";
    case "selected":
      return "secondary";
    case "accepted":
      return "success";
  }
};

const filteredQuotes = (status) => {
  return props.quotes.filter(quote => quote.status === status);
};

const getQuoteNumber = (status, index) => {
  const statusOrder = ['accepted', 'selected', 'created'];
  let quoteNumber = index + 1;
  
  for (let i = 0; i < statusOrder.indexOf(status); i++) {
    quoteNumber += filteredQuotes(statusOrder[i]).length;
  }
  
  return quoteNumber;
};
</script>
