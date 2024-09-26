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

// Computed property for all applications
const allApplications = computed(() => applicationStore.allApplications);

const agencyFilter = ref("");
const insuredFilter = ref("");

// Computed property for filtered applications
const filteredApplications = computed(() => {
  return allApplications.value.filter((application) => {
    const agencyName = application.agency.name.toLowerCase();
    const insuredName = application.insured.name.toLowerCase();
    const agencyFilterValue = agencyFilter.value.toLowerCase();
    const insuredFilterValue = insuredFilter.value.toLowerCase();

    return (
      (agencyFilterValue ? agencyName.includes(agencyFilterValue) : true) &&
      (insuredFilterValue ? insuredName.includes(insuredFilterValue) : true)
    );
  });
});

function handleDetails(id) {
  router.push({ name:"applications-details", params: { id } });
}

</script>

<template>
  <div class="container my-2 border">
    <CTable responsive striped hover>
      <CTableHead>
        <CTableRow>
          <CTableHeaderCell class="text-center" scope="col">#</CTableHeaderCell>
          <CTableHeaderCell class="text-center" scope="col"
            >Version</CTableHeaderCell
          >
          <CTableHeaderCell class="text-center" scope="col">Insured Name</CTableHeaderCell>
          <CTableHeaderCell class="text-center" scope="col">Agency Name</CTableHeaderCell>
          <CTableHeaderCell class="text-center" scope="col">Quotes</CTableHeaderCell>
          <CTableHeaderCell class="text-center" scope="col">Status</CTableHeaderCell>
          <CTableHeaderCell class="text-center" scope="col">Signup Date</CTableHeaderCell>
          <CTableHeaderCell class="text-center" scope="col">Details</CTableHeaderCell>
        </CTableRow>
      </CTableHead>

      <CTableBody>
        <CTableRow>
          <CTableDataCell></CTableDataCell>
          <CTableDataCell></CTableDataCell>
          <CTableDataCell class="text-center">
            <input
              type="text"
              class="form-control"
              placeholder="Filter by insured name"
              v-model="insuredFilter"
              style="width: 100%"
            />
          </CTableDataCell>
          <CTableDataCell class="text-center">
            <input
              type="text"
              class="form-control"
              placeholder="Filter by agency name"
              v-model="agencyFilter"
              style="width: 100%"
            />
          </CTableDataCell>
          <CTableDataCell></CTableDataCell>
          <CTableDataCell></CTableDataCell>
          <CTableDataCell></CTableDataCell>
          <CTableDataCell></CTableDataCell>
        </CTableRow>

        <CTableRow v-if="isLoading">
          <CTableDataCell colspan="8" class="text-center">Loading...</CTableDataCell>
        </CTableRow>

        <CTableRow v-else-if="!filteredApplications.length">
          <CTableDataCell colspan="8" class="text-center">No data to show</CTableDataCell>
        </CTableRow>

        <!-- Loop through filtered applications and populate rows -->
        <CTableRow
          v-for="(application, index) in filteredApplications"
          :key="application.uid"
        >
          <CTableDataCell class="text-center">{{
            application.id
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            application.version
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            application.insured.name
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            application.agency.name
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            application.selectedQuotes
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            getStatusText(application.status)
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            new Date(application.createdAt).toLocaleString('en-US', { 
              year: 'numeric', 
              month: '2-digit', 
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              hour12: false
            }).replace(',', '')
          }}</CTableDataCell>
          <CTableDataCell class="text-center">
            <CButton color="primary" @click="handleDetails(application.id)"
              >Details</CButton
            >
          </CTableDataCell>
        </CTableRow>
      </CTableBody>
    </CTable>
  </div>
</template>

<style scoped>
.form-control {
  max-width: 100%;
  font-size: 0.875rem;
}
</style>
