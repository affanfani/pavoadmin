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
    <CCol lg="4" class="d-flex" v-if="paymentData">
      <CCard class="mt-4 mb-3 boxShadow cardPavo rounded shadow-lg w-100">
        <CCardHeader class="bg-primary text-white">
          <div class="float-start mt-1">Payment Details</div>
        </CCardHeader>
        <CCardBody
          class="py-4 d-flex justify-content-center align-items-center card-table"
        >
          <div
            v-if="
              ['quoteAccepted', 'pendingApproval'].includes(
                paymentData.status
              ) &&
              paymentData.payment_details.number_of_monthly_payments_past_due >
                0
            "
            class="text-center"
          >
            <div class="mb-3 heading text-muted">
              Amount Due <br />
              {{
                paymentData.status === "pendingApproval"
                  ? ""
                  : "Down Payment + "
              }}{{
                paymentData.payment_details.number_of_monthly_payments_past_due
              }}
              Monthly Payment(s)
            </div>
            <h2 class="font-weight-bold" v-if="customPaymentData">
              {{ formatCurrency(customPaymentData.payment_details.amount) }}
            </h2>
            <h2 class="font-weight-bold" v-else>
              {{ formatCurrency(paymentData.payment_details.amount) }}
            </h2>
          </div>

          <div
            v-else-if="paymentData.status === 'quoteAccepted'"
            class="text-center"
          >
            <div class="mb-3 heading text-muted">Amount Due (Down Payment)</div>
            <h2 class="font-weight-bold" v-if="customPaymentData">
              {{ formatCurrency(customPaymentData.payment_details.amount) }}
            </h2>
            <h2 class="font-weight-bold" v-else>
              {{ formatCurrency(paymentData.payment_details.amount) }}
            </h2>
          </div>

          <div
            v-else-if="!paymentData.payment_details.due_date"
            class="text-center"
          >
            <p>No more payments due.</p>
          </div>

          <div
            v-else-if="
              paymentData.status === 'activated' &&
              !paymentData.payment_details.autopay
            "
            class="text-center"
          >
            <div class="mb-3 heading">Amount Due</div>
            <h3 class="font-weight-bold" v-if="customPaymentData">
              {{ formatCurrency(customPaymentData.payment_details.amount) }}
            </h3>
            <h3 class="font-weight-bold" v-else>
              {{ formatCurrency(paymentData.payment_details.amount) }}
            </h3>
            <p>
              <b>Due Date: {{ paymentData.payment_details.due_date }}</b>
            </p>
          </div>

          <div
            v-else-if="
              paymentData.status === 'activated' &&
              paymentData.payment_details.autopay
            "
            class="text-center"
          >
            <div class="mb-3 heading">Amount Due</div>
            <h3 class="font-weight-bold" v-if="customPaymentData">
              {{ formatCurrency(customPaymentData.payment_details.amount) }}
            </h3>
            <h3 class="font-weight-bold" v-else>
              {{ formatCurrency(paymentData.payment_details.amount) }}
            </h3>
            <p>
              <b>Due Date: {{ paymentData.payment_details.due_date }}</b>
            </p>
            <p
              v-if="
                paymentData.payment_details
                  .number_of_monthly_payments_past_due > 1
              "
            >
              <CButton
                @click="handleMakePayment()"
                color="info"
                class="me-2 rounded-pill"
                >Make Payment</CButton
              >
            </p>
            <p v-else>
              No action required!<br />Your payment has been scheduled.
            </p>
          </div>

          <div
            v-else-if="paymentData.status === 'pendingApproval'"
            class="text-center"
          >
            <h5 class="mb-3 mt-4 text-muted">
              Please check back in a couple of days!
            </h5>
            <p class="mb-3">
              Your Down Payment has been received and your loan is pending
              approval.
            </p>
            <p>
              Once approved, you will be able to set up Autopay or make
              individual payments towards your monthly amount due.
            </p>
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
                  <CCol v-if="payment_history.payment_type === 'down_payment'"
                    >Down Payment</CCol
                  >
                  <CCol v-else>Monthly Payment</CCol>
                  <CCol>{{
                    formatCurrency(payment_history.payment_amount)
                  }}</CCol>
                  <CCol>Processed</CCol>
                </CRow>
              </CListGroupItem>
            </CListGroup>
          </div>
        </CCardBody>
      </CCard>
    </CCol>

    <!-- Fallback Message if paymentData is null -->
    <CCol v-else class="w-100">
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
</style>
