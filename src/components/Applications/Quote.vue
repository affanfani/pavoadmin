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
            <CCardHeader>
              <strong>Quote #{{ index + 1 }}</strong>
            </CCardHeader>
            <CCardBody>
              <CListGroup>
                <CListGroupItem
                  ><strong>Quote ID:</strong> {{ quote.quoteId }}</CListGroupItem
                >
                <!-- Status with Badge -->
                <CListGroupItem>
                  <strong>Status:</strong>
                  <CBadge class="ms-2" :color="getBadgeColor(quote.status)" size="lg">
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
                  ><strong>Interest Rate:</strong>
                  {{ quote.interestRate }}%</CListGroupItem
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
            <CCardFooter>
              <CButton
                :href="isValidUrl(quote.quoteUrl) ? quote.quoteUrl : null"
                target="_blank"
                color="primary"
                :disabled="!isValidUrl(quote.quoteUrl)"
              >
                View Quote
              </CButton>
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
      return "primary";
    case "accepted":
      return "success";
  }
};

const filteredQuotes = (status) => {
  return props.quotes.filter(quote => quote.status === status);
};
</script>
