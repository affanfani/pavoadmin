<script setup>
import { ref } from "vue";
import { useToastStore } from "../../stores/toastStore";
import { useApplicationStore } from "../../stores/applicationStore";
import { useRoute } from "vue-router";
import { capitalizeFirstLetter } from "../../utils/capitalizeFirstLetter"
import GenericLoader from "../../components/Loader/GenericLoader.vue";

const route = useRoute()
const toastStore = useToastStore();
const applicationStore = useApplicationStore();
const quoteUpdateModal = ref(false);
const quoteUpdateConfirmationModal = ref(false)
const selectedQuote = ref(null);
const status = ref('');
const updateLoading = ref(false)
const id = route.params.id;
const editQuoteid = ref({});


import { formatCurrency } from "@/utils/format";
const props = defineProps({
  quotes: {
    type: Array,
    required: true,
  },
});


const refreshQuote = async (quoteInfo) => {
  try {
    updateLoading.value = true

    const response = await applicationStore.refreshQuote(quoteInfo.quoteUid, quoteInfo.quoteId);

    if (response && response.status === 200) {
      const updatedQuote = response.data;
      const quoteIndex = props.quotes.findIndex(quote => quote.quoteUid === quoteInfo.quoteUid);

      if (quoteIndex !== -1) {
        props.quotes[quoteIndex] = { ...props.quotes[quoteIndex], ...updatedQuote };
        toastStore.showToastNotification("Quote refreshed successfully");
      }
      updateLoading.value = false
    } else {
      toastStore.showToastNotification("Failed to refresh quote");
      updateLoading.value = false
    }
  } catch (error) {
    console.error("Error refreshing quote:", error);
    toastStore.showToastNotification("Error refreshing quote");
    updateLoading.value = false
  }
};



const addNewIdrefreshQuote = async (quoteInfo) => {
  try {
    updateLoading.value = true

    const response = await applicationStore.refreshQuote(quoteInfo.quoteUid, quoteInfo.newId);

    if (response && response.status === 200) {
      const updatedQuote = response.data;
      const quoteIndex = props.quotes.findIndex(quote => quote.quoteUid === quoteInfo.quoteUid);
      updateLoading.value = false
      editQuoteid.value[quoteInfo.quoteId] = false;
      delete quoteInfo.newId;

      if (quoteIndex !== -1) {
        props.quotes[quoteIndex] = { ...props.quotes[quoteIndex], ...updatedQuote };
        toastStore.showToastNotification("Quote refreshed successfully");
      }
    } else {
      updateLoading.value = false
      toastStore.showToastNotification("Failed to refresh quote");
    }
  } catch (error) {
    updateLoading.value = false
    console.error("Error refreshing quote:", error);
    toastStore.showToastNotification("Error refreshing quote");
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

const cancelEditQuote = (quote) => {
  editQuoteid.value[quote.quoteId] = false;
  delete quote.newId;
};

// Function to update the quote status
const updateQuoteStatus = async (uid) => {
  try {
    updateLoading.value = true
    const response = await applicationStore.updateQuoteStatus(id, uid, status.value);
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
</script>

<template>
  <CContainer v-if="updateLoading">
    <GenericLoader loadingText="Updating status..." />
  </CContainer>

  <CContainer v-else >
    
    <CRow v-if="quotes && quotes.length">
      <template v-for="status in ['accepted', 'selected', 'created']">
        <CCol v-for="(quote, index) in filteredQuotes(status)" :key="quote.quoteId" xs="12" md="6" lg="4" class="mb-4">
          <CCard>
            <CCardHeader class="d-flex justify-content-between bg-primary text-white">
              <strong>Quote # {{ getQuoteNumber(status, index) }}</strong>
              <strong>{{ quote.provider?.name }}</strong>
            </CCardHeader>
            <CCardBody>
              <CListGroup>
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
                      @click="addNewIdrefreshQuote(quote)">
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
