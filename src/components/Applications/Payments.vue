<script setup>
import { formatCurrency } from "@/utils/format";
import { defineProps } from "vue";

const props = defineProps({
  paymentData: {
    type: Object,
    required: true,
  },
});

console.log(props);
</script>

<template>
  <CRow class="g-0 w-100">
    <!-- Payment Details Section -->
    <CCol lg="4" class="d-flex text-center" v-if="paymentData">
      <CCard class="mt-4 mb-3 boxShadow cardPavo rounded shadow-lg w-100">
        <CCardHeader class="bg-primary text-white">
          <div class="float-start mt-1">Payment Details</div>
        </CCardHeader>
        <CCardBody
          class="py-4 d-flex justify-content-center align-items-center card-table"
        >
          <div v-if="paymentData.payment_details">
            <div class="mb-3 heading text-muted">Amount Due</div>
            <h2 class="font-weight-bold">
              {{ formatCurrency(paymentData.payment_details.amount) }}
            </h2>
            <p>
              <b>Due Date: {{ paymentData.payment_details.due_date }}</b>
            </p>
          </div>
          <div v-else class="text-center">
            <p>No more payments due.</p>
          </div>
        </CCardBody>
      </CCard>
    </CCol>

    <CCol lg="1" class="d-flex align-items-center justify-content-center">
      <!-- Empty column to create space -->
    </CCol>

    <!-- Payment History Section -->
    <CCol lg="7" class="d-flex" v-if="paymentData">
      <CCard class="mt-4 mb-3 boxShadow cardPavo rounded shadow-lg w-100">
        <CCardHeader class="bg-primary text-white">
          <div class="float-start mt-1">Payment History</div>
        </CCardHeader>
        <CCardBody class="py-4 card-table">
          <!-- <CVirtualScroller class="border" :visibleItems="5"> -->
          <div
          v-if="
                !paymentData.payment_histories ||
                paymentData.payment_histories.length === 0
                "
              class="text-center text-muted"
              >
              No payments have been made yet
            </div>
            <div v-else>
              <CListGroup>
                <CListGroupItem class="bg-light">
                  <CRow>
                    <CCol>Date</CCol>
                    <CCol>Type</CCol>
                    <CCol>Amount</CCol>
                    <CCol>Status</CCol>
                  </CRow>
                </CListGroupItem>
                <CListGroupItem
                  v-for="payment_history in paymentData.payment_histories"
                  :key="payment_history.uid"
                  class="border-bottom"
                >
                  <CRow>
                    <CCol>{{ payment_history.created_at.split("T")[0] }}</CCol>
                    <CCol
                      v-if="payment_history.payment_type === 'down_payment'"
                    >
                      Down Payment
                    </CCol>
                    <CCol v-else>Monthly Payment</CCol>
                    <CCol>{{
                      formatCurrency(payment_history.payment_amount)
                    }}</CCol>
                    <CCol>Processed</CCol>
                  </CRow>
                </CListGroupItem>
              </CListGroup>
            </div>
          <!-- </CVirtualScroller> -->
        </CCardBody>
      </CCard>
    </CCol>

    <!-- Fallback Message if paymentData is null -->
  </CRow>
  <CRow>
    <CCol v-if="paymentData == null" lg-12 class="w-100">
      <CAlert color="info">No Payments available</CAlert>
    </CCol>
  </CRow>
</template>

<style scoped>
.card-table {
  min-height: 200px;
}
.boxShadow {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}
.cardPavo {
  background-color: #ffffff;
}

.card-table {
  overflow: hidden;
}

.CListGroup {
  scrollbar-width: thin;
}

.CListGroup::-webkit-scrollbar {
  width: 8px;
}

.CListGroup::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 4px;
}
</style>
