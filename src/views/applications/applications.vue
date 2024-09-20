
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
    console.log(applicationStore.allApplications);
  } catch (error) {
    const toastStore = useToastStore();
    toastStore.showToastNotification("Error fetching applications:", error);
  } finally {
    isLoading.value = false;
  }
});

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
</script>


<template>
  <div class="container my-2 border">
    <CTable responsive striped hover>
      <CTableHead>
        <CTableRow>
          <CTableHeaderCell class="text-center" scope="col">#</CTableHeaderCell>
          <CTableHeaderCell class="text-center" scope="col">
            <div>Agency Name</div>
          </CTableHeaderCell>
          <CTableHeaderCell class="text-center" scope="col">
            <div>Insured Name</div>
            
          </CTableHeaderCell>
          <CTableHeaderCell class="text-center" scope="col"
            >Partner</CTableHeaderCell
          >
          <CTableHeaderCell class="text-center" scope="col"
            >Broker Email</CTableHeaderCell
          >
          <CTableHeaderCell class="text-center" scope="col"
            >Insured Email</CTableHeaderCell
          >
          <CTableHeaderCell class="text-center" scope="col"
            >Status</CTableHeaderCell
          >
          <CTableHeaderCell class="text-center" scope="col"
            >Type</CTableHeaderCell
          >
          <CTableHeaderCell class="text-center" scope="col"
            >Is Deleted</CTableHeaderCell
          >
        </CTableRow>
      </CTableHead>
      
      <CTableBody>
        <CTableHeaderCell></CTableHeaderCell>
        <CTableHeaderCell class="text-center" scope="col">
            <input
              type="text"
              class="form-control"
              placeholder="Filter by Agency"
              v-model="agencyFilter"
            />
        </CTableHeaderCell>
        <CTableHeaderCell class="text-center" scope="col">
          <input
              type="text"
              class="form-control"
              placeholder="Filter by Insured"
              v-model="insuredFilter"
            />
        </CTableHeaderCell>
        <CTableRow v-if="isLoading">
          <CTableDataCell colspan="8" class="text-center"
            >Loading...</CTableDataCell
          >
        </CTableRow>

        <CTableRow v-else-if="!filteredApplications.length">
          <CTableDataCell colspan="8" class="text-center"
            >No application data available</CTableDataCell
          >
        </CTableRow>

        <CTableRow
          v-for="(application, index) in filteredApplications"
          :key="`${application.uid}-${index}`"
        >
          <CTableHeaderCell class="text-center" scope="row">{{
            index + 1
          }}</CTableHeaderCell>
          <CTableDataCell class="text-center">{{
            application.agency.name
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            application.insured.name
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            application.partner.name
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            application.brokerSignatureEmail
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            application.insuredSignatureEmail
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            application.status
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            application.type
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            application.isDeleted
          }}</CTableDataCell>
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



