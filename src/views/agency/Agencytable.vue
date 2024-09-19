<script setup>
import { ref, onBeforeMount, computed } from "vue";
import { useAgencyStore } from "../../stores/agencyStore";
import { useToastStore } from "../../stores/toastStore";
import { useRouter } from 'vue-router';

const router = useRouter();

// Store instance
const agencyStore = useAgencyStore();

// Reactive state for loading
const isLoading = ref(true);

// Fetch agencies on component mount
onBeforeMount(async () => {
  try {
    await agencyStore.fetchAgency();
  } catch (error) {
    const toastStore = useToastStore();
    toastStore.showToastNotification("Error fetching agencies:", error);
  } finally {
    isLoading.value = false;
  }
});

// Computed property for all agencies
const allAgencies = computed(() => agencyStore.allAgencies);
// Method to handle the approval switch change
const handleApprovalChange = async (agencyId, isApproved) => {
  await agencyStore.updateAgencyApproval(agencyId, isApproved);
};

const nameFilter = ref("");
const approvedFilter = ref(null);
const hasEOFileFilter = ref(null);
// Computed property for filtered agencies
const filteredAgencies = computed(() => {
  return allAgencies.value.filter((agency) => {
    return (
      (nameFilter.value
        ? agency.name.toLowerCase().includes(nameFilter.value.toLowerCase())
        : true) &&
      (approvedFilter.value !== null
        ? agency.approved === approvedFilter.value
        : true) &&
      (hasEOFileFilter.value !== null
        ? agency.hasEOFile === hasEOFileFilter.value
        : true)
    );
  });
});

function handleEdit(id) {
  router.push({ name: 'agencies-details', params: { id } });
}
</script>

<template>
  <div class="container my-2 border">
    <CTable responsive striped hover>
      <CTableHead>
        <CTableRow>
          <CTableHeaderCell class="text-center" scope="col">#</CTableHeaderCell>
          <CTableHeaderCell class="text-center" scope="col"
            >Name</CTableHeaderCell
          >
          <CTableHeaderCell class="text-center" scope="col"
            >City</CTableHeaderCell
          >
          <CTableHeaderCell class="text-center" scope="col"
            >State</CTableHeaderCell
          >
          <CTableHeaderCell class="text-center" scope="col"
            >Has E&O File</CTableHeaderCell
          >
          <CTableHeaderCell class="text-center" scope="col"
            >Signup Date</CTableHeaderCell
          >
          <CTableHeaderCell class="text-center" scope="col"
            >Approved</CTableHeaderCell
          >
          <CTableHeaderCell class="text-center" scope="col"></CTableHeaderCell>
        </CTableRow>
        <CTableRow>
          <CTableHeaderCell></CTableHeaderCell>
          <CTableHeaderCell class="d-flex justify-content-center">
            <input
              type="text"
              class="form-control"
              placeholder="Filter by name"
              v-model="nameFilter"
              style="width: 100%"
            />
          </CTableHeaderCell>
          <CTableHeaderCell></CTableHeaderCell>
          <CTableHeaderCell></CTableHeaderCell>
          <CTableHeaderCell class="d-flex justify-content-center">
            <select
              class="form-select"
              v-model="hasEOFileFilter"
              style="width: 100%"
            >
              <option :value="null">Filter by E&O file</option>
              <option :value="true">Has E&O file</option>
              <option :value="false">No E&O file</option>
            </select>
          </CTableHeaderCell>
          <CTableHeaderCell></CTableHeaderCell>
          <CTableHeaderCell class="d-flex justify-content-center">
            <select
              class="form-select"
              v-model="approvedFilter"
              style="width: 100%"
            >
              <option :value="null">Filter by approval</option>
              <option :value="true">Approved</option>
              <option :value="false">Not Approved</option>
            </select>
          </CTableHeaderCell>
          <CTableHeaderCell></CTableHeaderCell>
        </CTableRow>
      </CTableHead>
      <CTableBody>
        <CTableRow v-if="isLoading">
          <CTableDataCell colspan="8" class="text-center"
            >Loading...</CTableDataCell
          >
        </CTableRow>

        <CTableRow v-else-if="!filteredAgencies.length">
          <CTableDataCell colspan="8" class="text-center"
            >No agency data available</CTableDataCell
          >
        </CTableRow>

        <CTableRow v-for="(agency, index) in filteredAgencies" :key="agency.id">
          <CTableHeaderCell class="text-center" scope="row">{{
            index + 1
          }}</CTableHeaderCell>
          <CTableDataCell class="text-center">{{ agency.name }}</CTableDataCell>
          <CTableDataCell class="text-center">{{ agency.city }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            agency.state
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            agency.hasEOFile ? "Yes" : "No"
          }}</CTableDataCell>
          <CTableDataCell class="text-center">{{
            agency.signupDate
          }}</CTableDataCell>
          <CTableDataCell class="text-center">
            <div class="form-check form-switch d-flex justify-content-center">
              <input
                class="form-check-input mx-2"
                type="checkbox"
                role="switch"
                :id="'flexSwitchCheckChecked-' + agency.id"
                :checked="agency.approved"
                @change="handleApprovalChange(agency.id, $event.target.checked)"
              />
              {{ agency.approved ? "Yes" : "No" }}
            </div>
          </CTableDataCell>
          <CTableDataCell class="text-center">
            <div class="d-flex justify-content-center align-items-center">
              <button
                class="btn btn-sm"
                style="background-color: #006269; color: white"
                @click="handleEdit(agency.id)"
              >
                Show
              </button>
            </div>
          </CTableDataCell>
        </CTableRow>
      </CTableBody>
    </CTable>
  </div>
</template>

<style scoped>
.form-control,
.form-select {
  max-width: 80%;
}

.btn {
  max-width: 100px; 
  white-space: nowrap; 
}
</style>
