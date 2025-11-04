<script setup>
import { ref, onBeforeMount, computed, watch } from "vue";
import { useApplicationStore } from "../../stores/applicationStore";
import { useToastStore } from "../../stores/toastStore";
import { useRouter } from "vue-router";
import { cibMaxcdn } from "@coreui/icons";

const router = useRouter();
const applicationStore = useApplicationStore();
const isLoading = ref(true);
const tableFilterValue = ref("");

// Filters for dropdown suggestions
const insuredNameInput = ref("");
const agencyNameInput = ref("");
const insuredNameFilter = ref("");
const agencyNameFilter = ref("");
const insuredNameSuggestions = ref([]);
const agencyNameSuggestions = ref([]);
const selectedStatus = ref("");

onBeforeMount(async () => {
  try {
    await applicationStore.fetchApplication();
  } catch (error) {
    const toastStore = useToastStore();
    toastStore.showToastNotification("Error fetching applications:", error);
  } finally {
    isLoading.value = false;
  }
});

const allApplications = computed(() => applicationStore.allApplications);

// Status Text depending on status
const statusText = computed(() => ({
  created: "Select Quote",
  quoteAccepted: "Waiting for Insured",
  pendingApproval: "Pending Approval",
  activated: "Active",
  latePayment: "Late Payment",
  intentToCancel: "Intent to Cancel",
  canceled: "Canceled for NonPayment",
  voided: "Voided",
  completed: "Completed",
  flat_cancelled: "Flat Cancelled"
}));

// Generate unique insured name suggestions without filtering table immediately
const getInsuredNameSuggestions = () => {
  const names = applicationStore.allApplications.map(app => app.insured.name);
  insuredNameSuggestions.value = [...new Set(names)].filter(name =>
    name.toLowerCase().includes(insuredNameInput.value.toLowerCase())
  );
};

// Generate unique agency name suggestions
const getAgencyNameSuggestions = () => {
  const names = applicationStore.allApplications.map(app => app.agency.name);
  agencyNameSuggestions.value = [...new Set(names)].filter(name =>
    name.toLowerCase().includes(agencyNameInput.value.toLowerCase())
  );
};

// Filter applications only when a value is selected
const filteredApplications = computed(() => {
  const filterValue = tableFilterValue.value?.toLowerCase();

  return applicationStore.allApplications.filter(app => {
    const matchesUID = !filterValue || String(app.uid || '').toLowerCase().includes(filterValue);
   
    const selectedQuotesText = String(app.selectedQuotes || '').toLowerCase();
   
    let quoteNumber = '';
    let accountNumber = '';
    
    if (app.externalIdentifiers && typeof app.externalIdentifiers === 'string') {
      try {
        const externalIdsObj = JSON.parse(app.externalIdentifiers.replace(/'/g, '"'));
        quoteNumber = String(externalIdsObj?.QuoteNumber || '').toLowerCase();
        accountNumber = String(externalIdsObj?.AccountNumber || externalIdsObj?.import_id || '').toLowerCase();
      } catch (e) {
        console.warn('Error parsing externalIdentifiers:', e);
      }
    }

    const quoteId = String(app.quoteId || '').toLowerCase();
   
    const matchesQuote =
      !filterValue ||
      selectedQuotesText.includes(filterValue) ||
      `qn: ${quoteNumber}`.includes(filterValue) ||
      `an: ${accountNumber}`.includes(filterValue) ||
      quoteNumber.includes(filterValue) ||
      accountNumber.includes(filterValue) || 
      quoteId.includes(filterValue);

    const matchesInsured = !insuredNameFilter.value || app.insured?.name === insuredNameFilter.value;
    const matchesAgency = !agencyNameFilter.value || app.agency?.name === agencyNameFilter.value;
    const matchesStatus = !selectedStatus.value || getStatusText(app.status) === selectedStatus.value;

    return (matchesUID || matchesQuote) && matchesInsured && matchesAgency && matchesStatus;
  });
});

// Function to select a name from the dropdown
const selectInsuredName = (name) => {
  insuredNameFilter.value = name;
  insuredNameInput.value = name;
  insuredNameSuggestions.value = [];
};

const selectAgencyName = (name) => {
  agencyNameFilter.value = name;
  agencyNameInput.value = name;
  agencyNameSuggestions.value = [];
};

// Watchers to reset filters when input is cleared
watch(insuredNameInput, (newValue) => {
  if (!newValue) {
    insuredNameFilter.value = "";
  }
});

watch(agencyNameInput, (newValue) => {
  if (!newValue) {
    agencyNameFilter.value = "";
  }
});

const columns = [
  { key: 'status', label: 'Status', filter: false, _style: { width: '8%' }},
  { key: 'insuredName', label: 'Insured Name', filter: true, _style: { width: '18%' }},
  { key: 'agencyName', label: 'Agency Name', filter: true, _style: { width: '18%' }},
  { key: 'agentEmail', label: 'Agent Email', filter: true, _style: {width: '20%'}},
  { key: 'companyName', label: 'FC', filter: false, _style: { width: '5%' }},
  { key: 'selectedQuotes', label: 'Quotes', filter: false, _style: {width: '11%', minWidth: '100px', whiteSpace: 'nowrap' }},
  { key: 'createdAt', label: 'Signup Date', filter: false, _style: {width: '15%' }},
  { key: 'actions', label: '', filter: false, _style: {width: '5%' }, sorter: false},
];

const getStatusText = (status) => {
  const StatusText = {
    created: "Select Quote",
    quoteAccepted: "Waiting for Insured",
    pendingApproval: "Pending Approval",
    activated: "Active",
    latePayment: "Late Payment",
    intentToCancel: "Intent to Cancel",
    canceled: "Canceled for NonPayment",
    voided: "Voided",
    completed: "Completed",
    flat_cancelled: "Flat Cancelled"
  };
  return StatusText[status] || status;
};

const getBadgeClass = (status) => {
  switch (status) {
    case 'Select Quote': 
      return 'status-bg-select'; 
    case 'Waiting for Insured': 
      return 'status-bg-signatures';
    case 'Pending Approval': 
      return 'status-bg-pending';
    case 'Active': 
      return 'status-bg-activated';
    case 'Late Payment':
      return 'status-bg-late';
    case 'Intent to Cancel': 
      return 'status-bg-intent'; 
    case 'Canceled for NonPayment':
      return 'status-bg-cancelled';
    case 'Voided':
      return 'status-bg-voided';
    case 'Completed':
      return 'status-bg-completed';
    case 'Flat Cancelled':
      return 'status-bg-flat_cancelled';
    default:
      return ''; 
  }
};

// Opens application details by application_uid in a separate page
const handleDetails = (application_uid) => {
  const routeData = router.resolve({ name: "Applications Details", params: { application_uid } });
  window.open(routeData.href, "_blank");
}

const hideInsuredDropdown = () => {
  setTimeout(() => {
    insuredNameSuggestions.value = [];
  }, 200);
};

const hideAgencyDropdown = () => {
  setTimeout(() => {
    agencyNameSuggestions.value = [];
  }, 200);
};
// Computed function in Vue.js transforms the filter Applications list 
// to prepare a new array with cleaner and more presentable data for UI 
const preparedApplications = computed(() => {
  return filteredApplications.value.map(app => {
    let externalIdsObj = null;
    if (app.externalIdentifiers) {
      try {
        externalIdsObj = JSON.parse(app.externalIdentifiers.replace(/'/g, '"'));
      } catch (e) {
        console.error("Error parsing externalIdentifiers:", e);
      }
    }
    
    const statusTxt = getStatusText(app.status);
    
    let selectedQuotesDisplay;
    if (statusTxt === 'Select Quote' || statusTxt === 'created') {
      selectedQuotesDisplay = app.selectedQuotes;
    } else if (externalIdsObj) {
      if (externalIdsObj.AccountNumber) {
        selectedQuotesDisplay = `AN: ${externalIdsObj.AccountNumber}`;
      } else if (externalIdsObj.QuoteNumber) {
        selectedQuotesDisplay = `QN: ${externalIdsObj.QuoteNumber}`;
      } else {
        selectedQuotesDisplay = app.selectedQuotes;
      }
    } else {
      selectedQuotesDisplay = app.selectedQuotes;
    }

    return {
      id: app.id,
      uid: app.uid,
      insuredName: app.insured.name,
      agencyName: app.agency.name,
      agentEmail: app.brokerEmail,
      companyName: (statusTxt === 'Select Quote') ? 'None' : shortenFinanceCompanyName(app.financeCompany),
      quoteId: app.quoteId,
      selectedQuotes: selectedQuotesDisplay,
      status: statusTxt,
      createdAt: formatDateTime(app.createdAt),
    };
  });
});

const shortenFinanceCompanyName = (name) => {
  if (!name) return 'None';
  const normalized = name.toLowerCase();
  if (normalized.includes('capital')) return 'Capital';
  if (normalized.includes('agile')) return 'Agile';
  if (normalized.includes('first')) return 'FIRST';
  if (normalized.includes('stetson')) return 'Stetson';
  return name;
}
// Format date
const formatDateTime = (dateString) => {
  const date = new Date(dateString);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Mes empieza en 0
  const day = String(date.getDate()).padStart(2, '0');

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${year}/${month}/${day} ${hours}:${minutes}`;
};
</script>

<template>
  <div class="my-2">
    <CFormInput class="w-25 d-flex " v-model="tableFilterValue" placeholder="Filter by UID, Quote # or ID, or Account #"
      aria-label="Filter by UID, Quote #, Account # or Quote ID" />
  </div>
  <div class="my-2 d-flex gap-3">
    <!-- Insured Name Filter -->
    <div class="position-relative">
      <CFormInput v-model="insuredNameInput" placeholder="Filter by Insured Name" @input="getInsuredNameSuggestions"
        @focus="getInsuredNameSuggestions" @blur="hideInsuredDropdown" />
      <div v-if="insuredNameSuggestions.length" class="dropdown-suggestions">
        <div v-for="(name, index) in insuredNameSuggestions" :key="index" @mousedown.prevent="selectInsuredName(name)"
          class="dropdown-item">
          {{ name }}
        </div>
      </div>
    </div>

    <!-- Agency Name Filter -->
    <div class="position-relative">
      <CFormInput v-model="agencyNameInput" placeholder="Filter by Agency Name" @input="getAgencyNameSuggestions"
        @focus="getAgencyNameSuggestions" @blur="hideAgencyDropdown" />
      <div v-if="agencyNameSuggestions.length" class="dropdown-suggestions">
        <div v-for="(name, index) in agencyNameSuggestions" :key="index" @mousedown.prevent="selectAgencyName(name)"
          class="dropdown-item">
          {{ name }}
        </div>
      </div>
    </div>
    <div class="position-relative">
      <CInputGroup class="mb-3">
        <CFormSelect v-model="selectedStatus">
          <option value="">All Status</option>
          <option v-for="(label, key) in statusText" :key="key" :value="label">{{ label }}</option>
        </CFormSelect>
      </CInputGroup>
    </div>

  </div>
  <CSmartTable
    :columns="columns" 
    :items="preparedApplications"
    :itemsPerPage="20"
    itemsPerPageSelect
    :itemsPerPageOptions="[20, 50, 100]"
    columnFilter
    columnSorter
    pagination
    :tableProps="{ striped: true, hover: true, responsive: true }"
    :loading="isLoading"
    :tableBodyProps="{ className: 'align-middle text-center' }"
  >    
    <template>
      <span class="text-nowrap">Insured Name</span>
    </template>

    <template>
      <span class="text-nowrap">Quotes</span>
    </template>
    
    <template #selectedQuotes="{ item }">
      <td class="text-center">
        {{ item.selectedQuotes }}
      </td>
    </template>
        
    <template #insuredName="{ item }">
      <td style="max-width: 180px; white-space: normal; word-break: break-word;">
        {{ item.insuredName }}
      </td>
    </template>

    <template #agencyName="{ item }">
      <td style="max-width: 180px; white-space: normal; word-break: break-word;">
        {{ item.agencyName }}
      </td>
    </template>     

    <template #status="{ item }">
      <td>
        <CBadge :class="getBadgeClass(item.status)">{{ getStatusText(item.status) }}</CBadge>
      </td>
    </template>

    <template #actions="{ item }">
      <td class="py-2 text-center">
        <CButton color="primary" variant="outline" square size="sm" @click="handleDetails(item.uid)">
          Details
        </CButton>
      </td>
    </template>
  </CSmartTable>
</template>

<style scoped>
.dropdown-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #ccc;
  max-height: 200px;
  overflow-y: auto;
  z-index: 10;
}

.dropdown-item {
  padding: 8px;
  cursor: pointer;
}

.dropdown-item:hover {
  background: #f0f0f0;
}

.text-nowrap {
  white-space: nowrap !important;
}

th {
  white-space: nowrap !important;
  vertical-align: middle;
}

th > div.d-inline {
  display: inline-block;
}

::v-deep thead th {
  text-align: center !important;
  vertical-align: middle !important;
}

.text-nowrap {
  white-space: nowrap !important;
}

th {
  white-space: nowrap !important;
  vertical-align: middle;
}

th > div.d-inline {
  display: inline-block;
}

::v-deep thead th {
  text-align: center !important;
  vertical-align: middle !important;
}

</style>