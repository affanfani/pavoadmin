<script setup>
import { ref, onMounted, watch, reactive } from "vue";
import { useToastStore } from "../../stores/toastStore";
import { useApplicationStore } from "../../stores/applicationStore";
import { useQuoteStore } from "../../stores/quoteStore";
import { useRoute } from "vue-router";
import { capitalizeFirstLetter } from "../../utils/capitalizeFirstLetter"
import GenericLoader from "../../components/Loader/GenericLoader.vue";


const route = useRoute()
const toastStore = useToastStore();
const applicationStore = useApplicationStore();
const quoteStore = useQuoteStore();
const quoteUpdateModal = ref(false);
const quoteUpdateConfirmationModal = ref(false)
const selectedQuote = ref(null);
const status = ref('');
const updateLoading = ref(false)
const id = route.params.id;
const editQuoteid = ref({});
const isEditing = ref(false);
const editingIndex = ref(null) 
const editableQuotes = reactive([])
const isSubmitting = ref(false);


import { formatCurrency } from "@/utils/format";
const props = defineProps({
  quotes: {
    type: Array,
    required: true,
  },
  applicationId: {
    type: [String, Number],
    required: true,
  },
});


watch(
  () => props.applicationId,
  (newVal) => {
    console.log("watch - applicationId changed to:", newVal);
  },
  { immediate: true }
);

const refreshQuote = async (quoteInfo) => {
  try {
    updateLoading.value = true
    let quoteId 
    if (quoteInfo.newId ) {
      quoteId = quoteInfo.newId
    } else {
      quoteId = quoteInfo.quoteId
    }

    const response = await applicationStore.refreshQuote(quoteInfo.quoteUid, quoteId);

    if (response && response.status === 200) {
      const updatedQuote = response.data;
      const quoteIndex = props.quotes.findIndex(quote => quote.quoteUid === quoteInfo.quoteUid);
      updateLoading.value = false
      if (quoteInfo.newId) {
        editQuoteid.value[quoteInfo.quoteId] = false;
        delete quoteInfo.newId;
      }

      if (quoteIndex !== -1) {
        props.quotes[quoteIndex] = { ...props.quotes[quoteIndex], ...updatedQuote };
        toastStore.showToastNotification("Quote refreshed successfully");
      }
      
    } else {
      toastStore.showToastNotification("Failed to refresh quote");
      updateLoading.value = false
      editQuoteid.value[quoteInfo.quoteId] = false;
      delete quoteInfo.newId;
    }
  } catch (error) {
    console.error("Error refreshing quote:", error);
    toastStore.showToastNotification("Error refreshing quote");
    updateLoading.value = false
    editQuoteid.value[quoteInfo.quoteId] = false;
    delete quoteInfo.newId;
  }
};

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
  return props.quotes.filter((quote) => quote.status === status);
};

const getQuoteNumber = (status, index) => {
  const statusOrder = ["accepted", "selected", "created"];
  let quoteNumber = index + 1;

  for (let i = 0; i < statusOrder.indexOf(status); i++) {
    quoteNumber += filteredQuotes(statusOrder[i]).length;
  }

  return quoteNumber;
};

// Function to open the modal and set the selected quote
const openModal = (quote) => {
  selectedQuote.value = quote;
  status.value = quote.status;
  quoteUpdateModal.value = true;
  quoteUpdateConfirmationModal.value = false;
};

const editQuotefunc = (quote, index) => {
  editQuoteid.value[quote.quoteId] = true;
};
// cancelEditQuote
const cancelEditQuote = (quote) => {
  editQuoteid.value[quote.quoteId] = false;
  delete quote.newId;
};
// Function to update the quote status
const updateQuoteStatus = async (uid) => {  
  try {
    updateLoading.value = true
    const response = await applicationStore.updateQuoteStatus(props.applicationId, uid, status.value);
    if (response && response.status === 200) {
      const quoteToUpdate = props.quotes.find(quote => quote.quoteUid === uid);
      if (quoteToUpdate) {
        quoteToUpdate.status = status.value;
      }

      toastStore.showToastNotification("Quote status updated successfully");
    }
  } catch (error) {
    toastStore.showToastNotification("Error updating quote status:", error);
  } finally {
    updateLoading.value = false
    quoteUpdateModal.value = false;
    quoteUpdateConfirmationModal.value = false;
  }
};
// Edit Quote
const startEditing = (idx) => {
  editingIndex.value = idx;  
  isEditing.value = true;
};
const cancelEditing = (idx) => {
  // restore the copy and exit edit mode  
  editingIndex.value = null

};
// Validate that all fields are filled in
const validateQuote = (index) => {
  const q = editableQuotes[index]
  if (!q.QuoteNumber || !q.amountFinanced || !q.apr || !q.financeCharge
      || !q.dueAtSigning || !q.firstPaymentDue || !q.numberOfPayments
      || !q.paymentAmount || !q.uploadFile) {
    return false
  }
  return true
}
// Save Changes
async function saveChanges (idx) {
  if (!validateQuote(idx)) {
    toastStore.showToastNotification("Info", "Please fill in all required fields")
    return
  }

  isSubmitting.value = true

  try {
    const index = idx    
    const quote = props.quotes[index]
    const quoteUid = quote.quoteUid || quote.quoteId
    const editable = editableQuotes[index]

    let upload_file_base64 = null

    if (editable.uploadFile) {
      upload_file_base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsDataURL(editable.uploadFile)
        reader.onload = () => resolve(reader.result.split(',')[1])
        reader.onerror = error => reject(error)
      })
    }

    const payload = {
      quote_id: '',
      quote_number: editable.QuoteNumber,
      amount_financed: editable.amountFinanced,
      apr: editable.apr,
      finance_charge: editable.financeCharge,
      due_at_signing: editable.dueAtSigning,
      first_payment_due: editable.firstPaymentDue,
      number_of_payments: editable.numberOfPayments,
      payment_amount: editable.paymentAmount,
      upload_file_base64
    }

    await quoteStore.updateQuote(quoteUid, payload)
    toastStore.showToastNotification('Success', 'Quote updated successfully')

    isEditing.value = false
    editingIndex.value = null  
  } catch (error) {    
      toastStore.showToastNotification('Error', error.message || 'Error updating quote')  
  } finally {
    isSubmitting.value = false
  }  
}
// Converts a JSON string into a valid JavaScript object
const parseIdentifiers = (externalIdentifiers) => {
  try {
    return JSON.parse(externalIdentifiers.replace(/'/g, '"'))
  } catch (e) {
    return {}
  }
}
// Keeps editable data in the frontend synchronized
//  with the original data that comes as props
const updateField = (index, field, val) => {
  if (field === 'firstPaymentDue') {
    editableQuotes[index][field] = val
    props.quotes[index][field] = val
    return
  }

  editableQuotes[index] = { ...editableQuotes[index], [field]: val }

  const quote = props.quotes[index]
  
  if (field === 'QuoteNumber' || field === 'AccountNumber') {
    const identifiers = parseIdentifiers(quote.externalIdentifiers)
    identifiers[field] = val
    quote.externalIdentifiers = JSON.stringify(identifiers)
  } else {    
    quote[field] = val
  }
}
// Function that ensures YYYY-MM-DD format for input type=date
const formatDateForInput = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
// Runs every time the quotes (props.quotes) 
// that the component receives from its parent change
watch(
  () => props.quotes,
  (newQuotes) => {
    editableQuotes.length = 0
    newQuotes.forEach((quote) => {
      const identifiers = parseIdentifiers(quote.externalIdentifiers)
      editableQuotes.push({
        QuoteNumber: identifiers.QuoteNumber || '',
        AccountNumber: identifiers.AccountNumber || '',
        amountFinanced: quote.amountFinanced || 0,
        apr: quote.apr || 0,
        financeCharge: quote.financeCharge || 0,
        dueAtSigning: quote.dueAtSigning || 0,
        firstPaymentDue: quote.firstPaymentDue
          ? formatDateForInput(quote.firstPaymentDue)
          : '',
        numberOfPayments: quote.numberOfPayments || 0,
        paymentAmount: quote.paymentAmount || 0,
        uploadFile: null,
      })
    })    
  },
  { immediate: true, deep: true }
)
</script>

<template>
  <CContainer v-if="updateLoading">
    <GenericLoader loadingText="Updating status..." />
  </CContainer>

  <CContainer v-else >
    
    <CRow v-if="quotes && quotes.length">
      <template v-for="status in ['accepted', 'selected', 'created']">
        <CCol v-for="(quote, index) in filteredQuotes(status)" :key="quote.quoteId" xs="12" md="6" lg="4" class="mb-4 d-flex align-items-stretch">
          <CCard class="w-100">
            <CCardHeader class="d-flex justify-content-between bg-primary text-white">
              <strong>Quote # {{ getQuoteNumber(status, index) }}</strong>
              <strong>{{ quote.provider?.name }}</strong>
              <template v-if="editingIndex !== index">
                <CButton 
                  color='light'
                  size="sm"                   
                  @click="startEditing(index)"
                >
                  Edit
                </CButton>
              </template>
              <template v-else >
                <CButtonGroup size="sm" class="gap-2">
                  <CButton color="success" @click="saveChanges(index)" :disabled="isSubmitting">{{isSubmitting ? 'Saving...' : 'Save'}}</CButton>
                  <CButton color="danger" @click="cancelEditing(index)">Cancel</CButton>
                </CButtonGroup>
              </template>
            </CCardHeader>
            <CCardBody>
              <CListGroup v-if="editingIndex !== index">
                <CListGroupItem>
                  <strong>Quote Number:</strong>
                  {{ JSON.parse(quote.externalIdentifiers.replace(/'/g, '"')).QuoteNumber }}
                    <a @click="refreshQuote(quote)"
                    v-if= "
                    (
                      quote.provider?.name === 'Agile Premium Finance'
                    || quote.provider?.name === 'Capital Premium Financing' || quote.provider?.name === 'Stetson Insurance Funding'
                    ||  quote.provider?.name === 'Siuprem'
                    ) && (quote.status === 'accepted')" href="#" class="mx-2 text-decoration-underline">
                    Get latest terms
                    </a>
                </CListGroupItem>
                <!-- Status with Badge -->
                <CListGroupItem>
                  <strong>Status:</strong>
                  <CBadge class="ms-2" :color="getBadgeColor(quote.status)">
                    {{ capitalizeFirstLetter(quote.status) }}
                  </CBadge>
                  <a v-if="isValidUrl(quote.quoteUrl)" href="#" class="mx-2 text-decoration-underline"
                    @click.prevent="openModal(quote)">Update</a>
                </CListGroupItem>
                <CListGroupItem><strong>Amount Financed:</strong> {{ formatCurrency(quote.amountFinanced) }}
                </CListGroupItem>
                <CListGroupItem><strong>APR:</strong> {{ quote.apr ? quote.apr + " %" : "N/A" }}</CListGroupItem>
                <CListGroupItem><strong>Finance Charge:</strong> {{ formatCurrency(quote.financeCharge) }}
                </CListGroupItem>
                <CListGroupItem><strong>Due at Signing:</strong> {{ formatCurrency(quote.dueAtSigning) }}
                </CListGroupItem>
                <CListGroupItem>
                  <strong>First Payment Due:</strong> {{
                    quote.firstPaymentDue
                      ? new Date(quote.firstPaymentDue).toLocaleString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "2-digit",
                          day: "2-digit",
                        }
                      ).replace(',', '')
                      : "N/A"
                  }}
                </CListGroupItem>
                <CListGroupItem><strong>Number of Payments:</strong> {{ quote.numberOfPayments }}</CListGroupItem>
                <CListGroupItem><strong>Payment Amount:</strong> {{ formatCurrency(quote.paymentAmount) }}
                </CListGroupItem>
                <CListGroupItem>
                  <strong>Account Number:</strong>
                  {{
                    quote.externalIdentifiers
                      ? JSON.parse(quote.externalIdentifiers.replace(/'/g, '"')).AccountNumber || 'N/A'
                      : 'N/A'
                  }}
                </CListGroupItem>
              </CListGroup>

              <CListGroup v-else>
                <CListGroupItem>
                  <strong>Quote Number:</strong>
                  <CInputGroup>                    
                    <CFormInput                      
                      v-model="editableQuotes[index].QuoteNumber"
                      @update:model-value="val => updateField(index, 'QuoteNumber', val)"
                      :disabled="isSubmitting"
                    />
                  </CInputGroup>
                </CListGroupItem>
                <CListGroupItem>
                  <strong>Amount Financed:</strong>                  
                  <CInputGroup>
                    <CInputGroupText>$</CInputGroupText>
                    <CFormInput
                      type="number"
                      step="0.01"
                      min="0"
                      v-model="editableQuotes[index].amountFinanced"
                      @update:model-value="val => updateField(index, 'amountFinanced', val)"
                      :disabled="isSubmitting"
                    />
                  </CInputGroup>
                </CListGroupItem>
                <CListGroupItem>
                  <strong>APR:</strong>
                  <CInputGroup>
                    <CFormInput
                      type="number"
                      step="0.01"
                      min="0"
                      v-model="editableQuotes[index].apr"
                      @update:model-value="val => updateField(index, 'apr', val)"
                      :disabled="isSubmitting"
                    />
                  </CInputGroup>
                </CListGroupItem>
                <CListGroupItem>
                  <strong>Finance Charge:</strong>
                  <CInputGroup>
                    <CInputGroupText>$</CInputGroupText>
                    <CFormInput
                      type="number"
                      step="0.01"
                      min="0"
                      v-model="editableQuotes[index].financeCharge"
                      @update:model-value="val => updateField(index, 'financeCharge', val)"
                      :disabled="isSubmitting"
                    />
                  </CInputGroup>
                </CListGroupItem>
                <CListGroupItem>
                  <strong>Due at Signing:</strong>
                  <CInputGroup>
                    <CInputGroupText>$</CInputGroupText>
                    <CFormInput
                      type="number"
                      step="0.01"
                      min="0"
                      v-model="editableQuotes[index].dueAtSigning"
                      @update:model-value="val => updateField(index, 'dueAtSigning', val)"
                      :disabled="isSubmitting"
                    />
                  </CInputGroup>
                </CListGroupItem>
                <CListGroupItem>
                  <strong>First Payment Due:</strong> 
                  <CInputGroup>
                    <CFormInput
                      type="date"
                      v-model="editableQuotes[index].firstPaymentDue"                      
                      @update:model-value="val => updateField(index, 'firstPaymentDue', val)"            
                      :disabled="isSubmitting"
                    />
                  </CInputGroup> 
                </CListGroupItem>
                <CListGroupItem>
                  <strong>Number of Payments:</strong>
                  <CFormInput
                    type="number"
                    step="1"
                    min="0"
                    v-model="editableQuotes[index].numberOfPayments"
                    @update:model-value="val => updateField(index, 'numberOfPayments', val)"
                    :disabled="isSubmitting"
                  />
                </CListGroupItem>
                <CListGroupItem>
                  <strong>Payment Amount:</strong>
                  <CInputGroup>
                    <CInputGroupText>$</CInputGroupText>
                    <CFormInput
                      type="number"
                      step="0.01"
                      min="0"
                      v-model="editableQuotes[index].paymentAmount"
                      @update:model-value="val => updateField(index, 'paymentAmount', val)"
                      :disabled="isSubmitting"
                    />
                  </CInputGroup>
                </CListGroupItem>                
                <CListGroupItem>
                  <strong>Upload File:</strong>
                  <CFormInput
                    type="file"
                    accept="application/pdf"
                    @change="event => {
                      const file = event.target.files ? event.target.files[0] : null
                      editableQuotes[index] = { ...editableQuotes[index], uploadFile: file }
                    }"                    
                    :disabled="isSubmitting"
                  />
                </CListGroupItem>                
              </CListGroup>
            </CCardBody>
            <CCardFooter class="d-flex justify-content-between">
              <CButton  :href="isValidUrl(quote.quoteUrl) ? quote.quoteUrl : null" target="_blank" color="primary"
                :disabled="!isValidUrl(quote.quoteUrl)">
                View Quote
              </CButton>
                <span v-if="!editQuoteid[quote.quoteId] && (
                      quote.provider?.name === 'Agile Premium Finance'
                    || quote.provider?.name === 'Capital Premium Financing' || quote.provider?.name === 'Stetson Insurance Funding'
                    ||  quote.provider?.name === 'Siuprem'
                    ) && (quote.status === 'accepted')" class="d-flex align-items-center" style="cursor: pointer;" @click="editQuotefunc(quote, index)">
                  <CIcon icon="cilPencil" class="text-info ms-3" size="sm" /> 
                  <strong>ID:</strong> {{ quote.quoteId }}
                </span>
                <div v-else-if="editQuoteid[quote.quoteId] && (
                      quote.provider?.name === 'Agile Premium Finance'
                    || quote.provider?.name === 'Capital Premium Financing' || quote.provider?.name === 'Stetson Insurance Funding'
                    ||  quote.provider?.name === 'Siuprem'
                    ) && (quote.status === 'accepted')" class="d-flex align-items-center">
                    <CFormInput 
                    :id="quote.quoteId"
                    placeholder="Enter new ID" 
                    class="me-2" 
                    type="number"
                    v-model="quote.newId"
                    @input="(e) => { e.target.value = e.target.value.replace(/\D/g, '') }"
                    />
                    <CButton 
                      color="success" 
                      size="sm" 
                      class="me-2" 
                      :disabled="!quote.newId" 
                      @click="refreshQuote(quote)">
                    Save
                    </CButton>
                    <CButton color="danger" size="sm" @click="cancelEditQuote(quote)">
                    Cancel
                    </CButton>
                </div>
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

  <!-- Modal for updating the quote status -->
  <CModal alignment="center" scrollable :visible="quoteUpdateModal" @close="() => { quoteUpdateModal = false }"
    aria-labelledby="VerticallyCenteredExample2">
    <CModalHeader>
      <CModalTitle>Update Quote Status</CModalTitle>
    </CModalHeader>
    <CModalBody>
      <CFormSelect v-model="status" aria-label="Select quote status">
        <option value="created">Created</option>
        <option value="selected">Selected</option>
        <option value="accepted">Accepted</option>
      </CFormSelect>
    </CModalBody>
    <CModalFooter>
      <CButton color="warning" @click="() => { quoteUpdateModal = false }">
        Close
      </CButton>
      <CButton color="primary" @click="() => { quoteUpdateConfirmationModal = true; quoteUpdateModal = false }">
        Update
      </CButton>
    </CModalFooter>
  </CModal>

  <!-- Confirmation -->

  <CModal alignment="center" scrollable :visible="quoteUpdateConfirmationModal"
    @close="() => { quoteUpdateConfirmationModal = false }" aria-labelledby="VerticallyCenteredExample2">
    <CModalHeader class="primary">
      <CModalTitle class="text-center">Are you sure you want to change? </CModalTitle>
    </CModalHeader>
    <CModalBody v-if="updateLoading">
      <GenericLoader loadingText="Updating status..." />
    </CModalBody>
    <CModalBody v-else class="text-center">

      <div class="mb-3">
        <strong>Quote Number:</strong> {{ JSON.parse(selectedQuote.externalIdentifiers.replace(/'/g, '"')).QuoteNumber
        }}
      </div>
      <div class="mb-3">
        <strong>Provider Name:</strong> {{ selectedQuote.provider.name }}
      </div>
      <div class="mb-3 d-flex justify-content-center gap-2">
        <CBadge class="d-flex justify-content-center align-items-center" :color="getBadgeColor(selectedQuote.status)">
          {{ capitalizeFirstLetter(selectedQuote.status) }}
        </CBadge>
        <span>
          <CIcon icon="cilArrowRight" class="text-primary" size="xl" />
        </span>
        <CBadge class="d-flex justify-content-center align-items-center" :color="getBadgeColor(status)">
          {{ capitalizeFirstLetter(status) }}
        </CBadge>
      </div>
    </CModalBody>
    <CModalFooter>
      <CButton color="warning" @click="() => { quoteUpdateConfirmationModal = false }" :disabled="updateLoading">
        Cancel
      </CButton>
      <CButton color="primary" @click="updateQuoteStatus(selectedQuote.quoteUid)" :disabled="updateLoading">
        Continue
      </CButton>
    </CModalFooter>
  </CModal>

</template>
