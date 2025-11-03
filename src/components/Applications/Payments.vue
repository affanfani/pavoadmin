<script setup>
import { ref, computed, watch } from "vue";
import { formatCurrency } from "@/utils/format";
import { usePaymentStore } from "../../stores/paymentStore";
import { useApplicationStore } from "../../stores/applicationStore";

const props = defineProps({
  applicationId: {
    type: String,
    required: true
  },
  acceptedQuote: {
    type: Array, 
    required: false, 
    default: () => [],
  },
})
const emit = defineEmits(['payment-updated']);

const applicationStore = useApplicationStore();
const paymentStore = usePaymentStore();
const appId = props.applicationId;

const visibleModal = ref(false);
const isEditing = ref(false);
const formattedAmount = ref('');
const formattedFeeAmount = ref('');
const paymentId = ref(null);
const deleteRecord = ref(false);
const confirmDeletion = ref(false);
const endorsementDropdownVisible = ref(false);

const paymentDetails = ref({
  amount: null,
  method: '',
  type: '',
  date: '',
  endorsementUid: '', // Ensure endorsementUid is part of payment details
  paymentStatus: '',
  fee_amount: null,
});
const currentTimeUTC = new Date().toISOString().split('T')[1].split('.')[0];

// Computed payment data
const paymentData = computed(() => paymentStore.getApplicationPaymentData);
const paymentDetailse = computed(() => paymentStore.getPaymentsDetails);

const customPaymentData = computed(() => paymentStore.getApplicationCustomPaymentData);

const endorsements = computed(() => {
  const endorsementList = paymentDetailse.value?.endorsements;
  const acceptedQuotes = props.acceptedQuote || [];

  if (!endorsementList || !Array.isArray(endorsementList)) {
    return [];
  }

  return endorsementList
    .filter(endorsement =>
      acceptedQuotes.some(
        quote => quote.endorsementUid && quote.endorsementUid === endorsement.endorsementUid
      )
    )
    .map((endorsement) => {
      const effDate = endorsement.effectiveDate
        ? new Date(endorsement.effectiveDate).toLocaleDateString('en-US')
        : '';      
      
      const quoteNumber = acceptedQuotes.find(
        quote => quote.endorsementUid === endorsement.endorsementUid
      )?.quoteId || '';

      const display = `${quoteNumber} - ${endorsement.lineOfBusinessName} - Eff. Date: ${effDate}`;

      return {
        value: endorsement.endorsementUid,
        display,
      };
    });
});
// Format user-entered currency
const formatAmount = (event) => {
  const raw = event.target.value.replace(/[^0-9.]/g, '');
  const [intPart, decimalPart] = raw.split('.');
  const formatted = Number(intPart || 0).toLocaleString() + (decimalPart ? `.${decimalPart}` : '');
  formattedAmount.value = formatted;
  paymentDetails.value.amount = formatted.replace(/,/g, '');
};

const formatFeeAmount = (event) => {
  const raw = event.target.value.replace(/[^0-9.]/g, '');
  const [intPart, decimalPart] = raw.split('.');
  const formatted = Number(intPart || 0).toLocaleString() + (decimalPart ? `.${decimalPart}` : '');
  formattedFeeAmount.value = formatted;
  paymentDetails.value.fee_amount = formatted.replace(/,/g, '');
};


// Modal handlers
const openAddPaymentModal = () => {
  isEditing.value = false;
  paymentDetails.value = { amount: null, method: '', type: '', date: '', endorsementUid: '', paymentStatus: '', fee_amount: null };
  formattedAmount.value = '';
  formattedFeeAmount.value = '';
  visibleModal.value = true;
  endorsementDropdownVisible.value = false;
};;

const openEditPaymentModal = (payment) => {
  isEditing.value = true;
  deleteRecord.value = true;
  paymentId.value = payment.id;
  
  paymentDetails.value = {
    amount: payment.payment_amount,
    method: payment.payment_method,
    fee_amount: payment.fees,
    type: payment.payment_type,
    date: payment.created_at ? payment.created_at.split('T')[0] : '', 
    endorsementUid: payment.endorsement_uid || '',
    paymentStatus: payment.payment_status || '', // Add payment status to details

  };

  formattedAmount.value = Number(payment.payment_amount).toLocaleString();
  formattedFeeAmount.value = Number(payment.fees).toLocaleString();

  if (payment.endorsement_uid) {
    paymentDetails.value.type = 'down_payment_endorsement';
    endorsementDropdownVisible.value = true;
  } else {
    endorsementDropdownVisible.value = payment.payment_type === 'down_payment_endorsement';
  }

  visibleModal.value = true;
};


// Payment operations
const addPayment = async (appId) => {
  const { amount, method, type, date, endorsementUid} = paymentDetails.value;
  if (amount && method && type && date) {
    const normalizedType = type === 'down_payment_endorsement' ? 'down_payment' : type;
    emit('payment-updated');
    await paymentStore.addPayment(appId, {
      ...paymentDetails.value,
      type: normalizedType,
      endorsementUid,  
    });
    visibleModal.value = false;
    
  }
};

const updatePayment = async (recordId) => {
  const { amount, method, type, date } = paymentDetails.value;

  if (amount && method && type && date) {
    const normalizedType = type === 'down_payment_endorsement' ? 'down_payment' : type;

    const payload = {
      ...paymentDetails.value,
      type: normalizedType,
      endorsementUid: type === 'down_payment_endorsement' 
        ? paymentDetails.value.endorsementUid 
        : null, 
    };

    emit('payment-updated');

    await paymentStore.updatePayment(recordId, payload);
    visibleModal.value = false;
    
  }
};


const deletePayment = async (recordId) => {
  await paymentStore.deletePayment(recordId);
  visibleModal.value = false;
  confirmDeletion.value = false;
  emit('payment-updated');
};

watch(() => paymentDetails.value.type, (newType) => {
  endorsementDropdownVisible.value = newType === 'down_payment_endorsement';
});

// Watcher to keep formattedAmount synced when amount changes externally
watch(() => paymentDetails.value.amount, (newVal) => {
  if (newVal !== null && newVal !== '' && !isNaN(newVal) && Number(newVal) > 0) {
    formattedAmount.value = Number(newVal).toLocaleString();
  } else {
    formattedAmount.value = '';
  }
});
</script> 
<template>
  <CRow v-if="paymentData == null">
    <CCol lg-12 class="w-100">
      <CAlert color="info">No Payments available</CAlert>
      <div class="d-flex justify-content-end">
        <CButton class="btn btn-primary mb-2" @click="openAddPaymentModal">Add Payment</CButton>
      </div>  
    </CCol>
  </CRow>
  <CRow v-else class="g-0 w-100">
    <!-- Payment Details Section -->
    <CCol lg="4" class="d-flex text-center" style="height: auto;">
      <CCard class="mt-4 mb-3 boxShadow cardPavo rounded shadow-lg w-100" style="height: auto;">
        <CCardHeader class="bg-primary text-white">
          <h5 class="card-header">
            <div class="text-start">Amount Due</div>
          </h5>
        </CCardHeader>
        <CCardBody class="py-4 d-flex justify-content-center align-items-center card-table">
          <div class="card-body py-4 d-flex justify-content-center align-items-center card-table">
            <!-- Down payment made but waiting for insured to sign -->
            <div v-if="paymentData.status === 'quoteAccepted' && paymentData.payment_details.current_amount_due.amount == 0 && !paymentData.pfa_signed">
                <h5 class="mb-3 mt-4">Awaiting Signature</h5>
                <p class="mb-3">
                    We are waiting for the insured to sign the finance agreement.
                </p>
                <p>
                    Once signed, this will be send to the Finance Company for activation.
                </p>
            </div>

            <!-- Down payment made and insured signed.  Waiting for account to get activated -->
            <div v-else-if="paymentData.status === 'pendingApproval'">
                <h5 class="mb-3 mt-4">Please check back in a couple of days!</h5>
                <p class="mb-3">
                    Your Down Payment has been received and your loan is pending approval.
                </p>
                <p>
                    Once approved, you will be able to set up Autopay or make individual payments towards your
                    monthly amount due.
                </p>
            </div>

            <!-- Closed Account -->
            <div v-else-if="paymentData.status === 'closed'">
                <p>
                    No more payments due.
                </p>
            </div>

            <!-- Active Account -->
            <div v-else-if="paymentData.payment_details.current_amount_due.amount > 0" class="text-center">
                <h2 class="mb-1" v-if="customPaymentData">{{
                    formatCurrency(customPaymentData.payment_details.current_amount_due.amount) }}</h2>
                <h2 class="mb-1" v-else>{{
                    formatCurrency(paymentData.payment_details.current_amount_due.amount) }}
                </h2>
                <p v-if="!paymentData.autopay">
                    <div class="mb-2">
                        <b>Due Date: 
                            <span v-if="paymentData.payment_details.due_date" :class="{ 'text-danger': new Date(paymentData.payment_details.due_date) < new Date() }">
                                {{ new Date(paymentData.payment_details.due_date).toLocaleDateString("en-US", { timeZone: "UTC" }) }}
                            </span>
                            <span v-else class="text-danger">Now</span>
                        </b>
                    </div>
                    
                    <span v-if="paymentData.payment_details.current_amount_due_type === 'down_payment'">Down payment</span>
                    <span v-if="paymentData.payment_details.current_amount_due_type === 'monthly_payment'">Monthly payment</span>
                    <span v-if="paymentData.payment_details.current_amount_due_type === 'late_payment'" class="text-danger h6"><b>Late payment</b></span>
                    <span v-if="paymentData.payment_details.current_amount_due_type === 'down_payment_plus'">Down payment + First Installment</span>
                </p>
                
                <p v-if="paymentData.autopay">
                    No action required!<br />
                    Your payment has been scheduled.
                </p>
                <div v-if="props.showPaymentSign">You have document(s) to sign before you can make a payment</div>
                <div v-else-if="paymentData.payment_details.payment_active">
                    <button @click="props.handleMakePayment()" type="button" class="btn btn-info me-2 mb-2">
                        Make Payment
                    </button>
                    <button v-if="paymentData.payment_details.current_amount_due_type === 'monthly_payment' && !paymentData.autopay" 
                        @click="handleSetupAutoPay()" type="button" class="btn btn-info me-2">
                        Setup Autopay 
                    </button>
                </div>
                
            </div>

            <!-- Something went wrong -->
            <div v-else class="text-center">
                <p>
                    We are experiencing technical difficulties<br /><br />
                    If this continues, please contact us at <a href="mailto:hello@pavoinsure.com">hello@pavoinsure.com</a>
                </p>
            </div>
            
            
            <!--
            <div class="text-center" v-if="paymentData.downAmount.amount > 0">

              <h2 v-if="customPaymentData">{{
                formatCurrency(customPaymentData.downAmount.amount) }}</h2>
              <h2 v-else>{{
                formatCurrency(paymentData.downAmount.amount) }}
              </h2>
              <div class="mb-2">
                Down Payment
              </div>
              <p>
                <b>Due Date:
                  <span>Now</span>
                </b>
                <br>
              </p>
            </div>
            <div class="text-center"
              v-else-if="(paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel') && paymentData.payment_details.autopay">
              <h3 v-if="customPaymentData">{{
                formatCurrency(customPaymentData.monthlyAmount.amount) }}</h3>
              <h3 v-else>{{
                formatCurrency(paymentData.monthlyAmount.amount) }}</h3>
              <p>
                No action required!<br />
                This payment has been scheduled.
              </p>
            </div>

            <div class="text-center" v-else-if="paymentData.lateAmount.amount > 0">

              <h2 v-if="customPaymentData" class="text-danger">{{
                formatCurrency(customPaymentData.lateAmount.amount) }}</h2>
              <h2 v-else class="text-danger">{{
                formatCurrency(paymentData.lateAmount.amount) }}
              </h2>
              <div class="mb-2">
                Late Payment
              </div>
              <p>
                <b>Due Date:
                  <span>Now</span>
                </b>
                <br>
              </p>
            </div>
            <div class="text-center" v-else-if="paymentData.monthlyDownAmount.amount > 0">
              <h2 class="mb-1" v-if="customPaymentData">{{
                formatCurrency(customPaymentData.downAmount.amount) }}</h2>
              <h2 class="mb-1" v-else>{{
                formatCurrency(paymentData.downAmount.amount) }}
              </h2>
              <div class="mb-2">
                <span v-if="paymentData.downAmount.amount > 0">Down Payment</span>
              </div>

              <div class="mb-2"><b>Due Date: Now</b></div>
              <span>Monthly payment of {{ formatCurrency(paymentData.monthlyAmount.amount) }} is due on {{ new
                Date(paymentData.monthlyDueDate).toLocaleDateString("en-US") }}</span>
            </div>
            <div class="text-center"
              v-else-if="(paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel') && !paymentData.payment_details.autopay">
              <div class="mb-3 heading">
                Amount Due
              </div>
              <h3 v-if="customPaymentData">{{
                formatCurrency(customPaymentData.monthlyAmount.amount) }}</h3>
              <h3 v-else>{{
                formatCurrency(paymentData.monthlyAmount.amount) }}</h3>
              <p><b>Due Date:{{ new Date(paymentData.monthlyDueDate).toLocaleDateString("en-US") }}</b></p>
            </div>
            <div class="text-center" v-else-if="paymentData.totalAmount.amount > 0">

              <h2 v-if="customPaymentData">{{
                formatCurrency(customPaymentData.totalAmount.amount) }}</h2>
              <h2 v-else>{{
                formatCurrency(paymentData.totalAmount.amount) }}
              </h2>
              <div class="mb-2">
                <span v-if="paymentData.downAmount.amount > 0">Down Payment</span>
                <span v-if="paymentData.lateAmount.amount > 0">
                  <span v-if="paymentData.downAmount.amount > 0"> + </span>
                  Late Payment
                </span>
                <span>
                  <span v-if="paymentData.downAmount.amount > 0 || paymentData.lateAmount.amount > 0"> + </span>
                  Monthly Payment
                </span>
              </div>
              <p>
                <b>Due Date:
                  <span v-if="paymentData.downAmount.amount > 0 || paymentData.lateAmount.amount > 0">Now</span>
                  <span v-else>{{ new Date(paymentData.monthlyDueDate).toLocaleDateString("en-US") }}</span>
                </b>
                <br>
                <span v-if="paymentData.downAmount.amount > 0 || paymentData.lateAmount.amount > 0"> of which {{
                  formatCurrency(paymentData.monthlyAmount.amount) }} is due on {{ paymentData.monthlyDueDate }}</span>
              </p>
            </div>
            <div class="text-center"
              v-else-if="['quoteAccepted', 'pendingApproval'].includes(paymentData.status) && paymentData.payment_details.number_of_monthly_payments_past_due > 0">
              <div class="mb-3 heading">
                Amount Due <br />
                ( {{ paymentData.status === 'pendingApproval' ? '' : 'Down Payment + ' }}{{
                paymentData.payment_details.number_of_monthly_payments_past_due }} Monthly Payment(s) )
              </div>
              <h2 v-if="customPaymentData">{{
                formatCurrency(customPaymentData.payment_details.amount) }}</h2>
              <h2 v-else>{{
                formatCurrency(paymentData.payment_details.amount) }}</h2>
            </div>
            <div class="text-center" v-else-if="paymentData.status === 'quoteAccepted'">
              <div class="mb-3 heading">
                Amount Due
                (Down Payment)
              </div>
              <h2 v-if="customPaymentData">{{
                formatCurrency(customPaymentData.payment_details.amount) }}</h2>
              <h2 v-else>{{
                formatCurrency(paymentData.payment_details.amount) }}</h2>
            </div>
            <div class="text-center" v-else-if="!paymentData.payment_details.due_date">
              <p>
                No more payments due.
              </p>
            </div>
            <!--<div class="text-center"
              v-else-if="(paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel') && paymentData.payment_details.autopay">
              <div class="mb-3 heading">
                Amount Due
              </div>
              <h3 v-if="customPaymentData">{{
                formatCurrency(customPaymentData.payment_details.amount) }}</h3>
              <h3 v-else>{{
                formatCurrency(paymentData.payment_details.amount) }}</h3>
              <p><b>Due Date: {{ new Date(paymentData.monthlyDueDate).toLocaleDateString("en-US") }}</b></p>
            </div>
            -->
          </div>
        </CCardBody>
      </CCard>
    </CCol>

    <CCol lg="1" class="d-flex align-items-center justify-content-center">
      <!-- Empty column to create space -->
    </CCol>

    <!-- Payment History Section -->
    <CCol lg="7" class="d-flex" style="height: auto;">
      <CCard class="mt-4 mb-3 boxShadow cardPavo rounded shadow-lg w-100" style="height: auto;">
        <CCardHeader class="bg-primary text-white d-flex justify-content-between">
          <h5 class="card-header">
            <div class="text-start">Payment History</div>
          </h5>          
        </CCardHeader>
        <CCardBody class=" py-4 card-table overflow-auto body-hight">
          <div v-if="
            !paymentData.payment_histories ||
            paymentData.payment_histories.length === 0
          " class="text-center text-muted">
            No payments have been made yet
          </div>
          <div v-else>
            <CListGroup class="overflow-auto">
              <CListGroupItem class="bg-light">
                <CRow>
                  <CCol><b>Date</b></CCol>
                  <CCol><b>Type</b></CCol>
                  <CCol><b>Amount</b></CCol>
                  <CCol><b>Fees</b></CCol>
                  <CCol><b>Status</b></CCol>
                  <CCol></CCol>
                </CRow>
              </CListGroupItem>
              <CListGroupItem v-for="payment_history in paymentData.payment_histories" :key="payment_history.id"
                class="border-bottom">

                <CRow>
                  <CCol>
                    {{ new Date(payment_history.created_at + 'Z').toISOString().split("T")[0] }}
                  </CCol>
                    <CCol v-if="payment_history.payment_type == 'down_payment'">Down Payment<span
                      v-if="payment_history.endorsement_uid">{{ ' (Endorsement)' }}</span></CCol>
                    <CCol v-else-if="payment_history.payment_type == 'late_payment'">Late Payment</CCol>
                    <CCol v-else>Monthly Payment</CCol>
                  <CCol>{{
                    formatCurrency(payment_history.payment_amount)
                    }}</CCol>
                    <CCol>{{
                    formatCurrency(payment_history.fees)
                    }}</CCol>
                  <CCol>{{ (payment_history.payment_status) ? payment_history.payment_status : 'processed' }}</CCol>
                  <CCol>
                    <a href="#"
                      @click.prevent="openEditPaymentModal(payment_history)">Edit</a>
                  </CCol>
                </CRow>
              </CListGroupItem>
            </CListGroup>
          </div>
        </CCardBody>
      </CCard>
    </CCol>
    <div class="d-flex justify-content-end">
      <CButton class="btn btn-primary mb-2" @click="openAddPaymentModal">Add Payment</CButton>
    </div>
      
    <!-- Fallback Message if paymentData is null -->
  </CRow>

  <!-- Modal for payment -->
  <CModal alignment="center" scrollable backdrop="static" :visible="visibleModal"
    @close="() => { visibleModal = false; paymentDetails.amount = null, deleteRecord = false }"
    aria-labelledby="VerticallyCenteredExample2">
    <CModalHeader>
      <CModalTitle id="VerticallyCenteredExample2"> {{ deleteRecord ? 'Edit Payment Details' : 'Enter New Payment' }}
      </CModalTitle>
    </CModalHeader>

  <CModalBody>
    <!-- Amount Input -->
    <div class="mb-1">
      <CInputGroup>
        <CInputGroupText>💲</CInputGroupText>
        <CFormInput v-model="formattedAmount" @input="formatAmount"
          placeholder="Enter amount" type="text" />
      </CInputGroup>
    </div>

    <!-- Fee Amount -->
    <div class="mb-1">
      <CInputGroup>
        <CInputGroupText>💲</CInputGroupText>
        <CFormInput v-model="formattedFeeAmount" @input="formatFeeAmount"
          placeholder="Enter fee amount" type="text" />
      </CInputGroup>
    </div>

    <!-- Date Picker -->
    <div class="mb-1">
      <CInputGroup>
        <CInputGroupText>🗓️</CInputGroupText>
        <CFormInput id="paymentDate" type="date" v-model="paymentDetails.date" />
      </CInputGroup>
    </div>

    <!-- Payment method -->
    <div class="mb-1">
      <CInputGroup>
        <CInputGroupText>💳</CInputGroupText>
        <CFormSelect v-model="paymentDetails.method" class="form-control" placeholder="Select Payment Method">
          <option value=""></option>
          <option value="cc"> Credit Card</option>
          <option value="ach">ACH</option>
          <option value="other">Other</option>
        </CFormSelect>
      </CInputGroup>
    </div>

    <!-- Dropdown Selection -->
    <div class="mb-1">
      <CInputGroup>
        <CInputGroupText>📂</CInputGroupText>
        <CFormSelect v-model="paymentDetails.type" class="form-control">
          <option value=""></option>
          <option value="down_payment">Down Payment</option>
          <option value="monthly_payment">Monthly Payment</option>
          <option value="late_payment">Late Payment</option>
          <option value="down_payment_endorsement">Down Payment (Endorsement)</option>
        </CFormSelect>
      </CInputGroup>
    </div>
     <!-- Check box -->
    <div class="mb-1">
      <CFormCheck 
      label="Agency collected this payment"
      :checked="paymentDetails.paymentStatus === 'Agency collected'"
      @change="paymentDetails.paymentStatus = $event.target.checked ? 'Agency collected' : ''"
      />
    </div>


    <!-- Conditional Endorsement Dropdown -->
    <div v-show="endorsementDropdownVisible" class="mt-1" style="transition: opacity 0.3s ease;">
      <CInputGroup>
        <CInputGroupText>📄</CInputGroupText>
        <CFormSelect v-model="paymentDetails.endorsementUid" class="form-control" placeholder="Select Endorsement">
          <option value=""></option>
          <option v-for="endorsement in endorsements" :key="endorsement.value" :value="endorsement.value">
            {{ endorsement.display }}
          </option>
        </CFormSelect>
      </CInputGroup>
      <div v-if="paymentDetails.endorsementUid && !endorsements.some(e => e.value === paymentDetails.endorsementUid)" class="text-warning mt-1">
        <small>Current value: {{ paymentDetails.endorsementUid }} (not in available endorsements)</small>
      </div>
    </div>
  </CModalBody>
  <CModalFooter class="d-flex justify-content-between">
      <div>
        <CButton v-if="deleteRecord" type="submit" class="btn btn-danger text-light"
          @click="() => { confirmDeletion = true }">
          Delete
        </CButton>
      </div>

      <div class="ms-auto">
        <CButton class="mx-2" color="info"
          @click="() => { visibleModal = false; paymentDetails.amount = null; deleteRecord = false, paymentDetails.fee_amount = null }">
          Close
        </CButton>
        <CButton v-if="deleteRecord" type="submit" color="primary" @click="updatePayment(paymentId)">
          Update
        </CButton>

        <!-- Add Button -->
        <CButton v-else type="submit" color="primary" @click="addPayment(appId)">
          Add
        </CButton>
      </div>
    </CModalFooter>
  </CModal>


  <!-- confirmation modal -->
  <CModal alignment="center" backdrop="static" :visible="confirmDeletion" @close="() => { confirmDeletion = false }"
    aria-labelledby="VerticallyCenteredExample">
    <CModalHeader>
      <CModalTitle id="VerticallyCenteredExample">Are you sure?</CModalTitle>
    </CModalHeader>
    <!-- <CModalBody>
    </CModalBody> -->
    <CModalFooter>
      <CButton color="info" @click="() => { confirmDeletion = false }">
        Close
      </CButton>
      <CButton class="btn btn-danger text-light" @click="deletePayment(paymentId)">Delete</CButton>
    </CModalFooter>
  </CModal>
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
.body-hight{
  max-height: 300px;
}
.CListGroup::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 4px;
}
</style>
