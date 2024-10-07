<script setup>
import { ref, onBeforeMount, computed } from "vue";
import { useApplicationStore } from "../../stores/applicationStore";
import { useToastStore } from "../../stores/toastStore";
import { useRouter } from "vue-router";

const router = useRouter();

const applicationStore = useApplicationStore();
const isLoading = ref(true);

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

const StatusText = {
  created: "Select Quote",
  quoteAccepted: "Awaiting Insured",
  pendingApproval: "Pending Approval",
  activated: "Active",
  latePayment: "Late Payment",
  intentToCancel: "Intent to Cancel",
  canceled: "Canceled",
};

const getStatusText = (status) => StatusText[status] || status;


const allApplications = computed(() => applicationStore.allApplications);

function handleDetails(id) {
  router.push({ name:"applications-details", params: { id } });
}

const filteredApplications = computed(() => {
  return allApplications.value.map(app => ({
    ...app,
    insuredName: app.insured.name,
    agencyName: app.agency.name,
    status: getStatusText(app.status),
    createdAt: new Date(app.createdAt).toLocaleString('en-US', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).replace(',', '')
  }));
});

const columns = [
      { key: 'id', label: '#',filter: false, _style: {width: '5%' }, sorter: false},
      { key: 'version', label: 'Version',filter: false, _style: {width: '10%' }},
      { key: 'insuredName', label: 'Insured Name', filter: true, _style: {width: '20%' }},
      { key: 'agencyName', label: 'Agency Name', filter: true, _style: {width: '20%' }},
      { key: 'selectedQuotes', label: 'Quotes', filter: false, _style: {width: '10%' }},
      { key: 'status', label: 'Status', filter: false, _style: {width: '15%' }},
      { key: 'createdAt', label: 'Signup Date',filter: false, _style: {width: '15%' }},
      { key: 'actions', label: '', filter: false, _style: {width: '5%' }, sorter: false},
    ]

  const totalPages = computed(() => Math.max(Math.ceil(records.value / itemsPerPage.value), 1));

</script>

<template>
  <CSmartTable
    :columns="columns"
    :items="filteredApplications"
    :itemsPerPage="20"
    itemsPerPageSelect
    :itemsPerPageOptions="[20, 50, 100]"
    :columnFilter="{ external: false }"
    columnSorter
    :pagination="{ external: false }"
    @active-page-change="(_activePage) => {
      activePage = _activePage;
    }"
    @items-per-page-change="(_itemsPerPage) => {
      itemsPerPage = _itemsPerPage;
    }"
    :tableProps="{
      striped: true,
      hover: true,
      responsive: true,
    }"
    :tableBodyProps="{
      className: 'align-middle text-center',
    }"
    :loading="isLoading"
    
  >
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

<style scoped>
.form-control {
  max-width: 100%;
  font-size: 0.875rem;
}

.table {
  table-layout: fixed;
  width: 100%;
}

.table th, .table td {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
