<script setup>
import { ref, onBeforeMount, computed } from "vue";
import { useApplicationStore } from "../../stores/applicationStore";
import { useToastStore } from "../../stores/toastStore";
import { useRouter } from "vue-router";

const router = useRouter();
const applicationStore = useApplicationStore();
const isLoading = ref(true);
const tableFilterValue = ref("");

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

const columns = [
  { key: 'insuredName', label: 'Insured Name', filter: true, _style: { width: '20%' }},
  { key: 'agencyName', label: 'Agency Name', filter: true, _style: { width: '20%' }},
  {key: 'agentEmail', label: 'Agent Email', filter: true, _style: {width: '20%'}},
  { key: 'selectedQuotes', label: 'Quotes', filter: false, _style: {width: '10%' }},
  { key: 'status', label: 'Status', filter: false, _style: {width: '10%' }},
  { key: 'createdAt', label: 'Signup Date', filter: false, _style: {width: '10%' }},
  { key: 'actions', label: '', filter: false, _style: {width: '10%' }, sorter: false},
];

const getStatusText = (status) => {
  const StatusText = {
    created: "Select Quote",
    quoteAccepted: "Waiting for Insured",
    pendingApproval: "Pending Approval",
    activated: "Active",
    latePayment: "Late Payment",
    intentToCancel: "Intent to Cancel",
    canceled: "Canceled",
    voided: "Voided"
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
    case 'Canceled':
      return 'status-bg-cancelled';
    case 'Voided':
      return 'status-bg-voided'
    default:
      return ''; 
  }
};

function handleDetails(id) {
  router.push({ name:"Applications Details", params: { id } });
}

// Filtered applications based on UID
const filteredApplications = computed(() => {
  return applicationStore.allApplications.filter(app =>
    app.uid.toLowerCase().includes(tableFilterValue.value.toLowerCase())
  );
});
</script>

<template>
  <div class="my-2">
    <CFormInput
      class="w-25 d-flex "
      v-model="tableFilterValue"
      placeholder="Filter by UID"
      aria-label="Filter by UID"
    />
  </div>
  <CSmartTable
    :columns="columns"
    :items="filteredApplications.map(app => ({
      id: app.id,
      uid: app.uid,
      insuredName: app.insured.name,
      agencyName: app.agency.name,
      agentEmail: app.brokerEmail,
      selectedQuotes: app.selectedQuotes,
      status: getStatusText(app.status),
      createdAt: new Date(app.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC'}).replace(',', '')
    }))"
    :itemsPerPage="20"
    itemsPerPageSelect
    :itemsPerPageOptions="[20, 50, 100]"
    columnFilter
    columnSorter
    pagination
    :tableProps="{
      striped: true,
      hover: true,
      responsive: true,
    }"
    :loading="isLoading"
    :tableBodyProps="{
      className: 'align-middle text-center',
    }"
  >

  <template #status="{ item }">
  <td>
    <CBadge :class="getBadgeClass(item.status)">{{ getStatusText(item.status) }}</CBadge>
  </td>
</template>

    <template #actions="{ item }">
      <td class="py-2 text-center">
        <CButton
          color="primary"
          variant="outline"
          square
          size="sm"
          @click="handleDetails(item.id)"
        >
          Details
        </CButton>
      </td>
    </template>
  </CSmartTable>
</template>
