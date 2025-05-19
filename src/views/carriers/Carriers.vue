<script setup>
import { computed, ref, onBeforeMount, watch } from "vue";
import { useCarrierStore } from "@/stores/carriers";
import { useToastStore } from "@/stores/toastStore";
import ApprovedSwitch from '@/components/ApprovedSwitch.vue';


const carriersStore = useCarrierStore();
const isLoading = ref(true);
const toastStore = useToastStore();

const nameInput = ref("");
const nameFilter = ref("");
const nameSuggestions = ref([]);
const details = ref([]);
const filteredCarriers = ref([]);

onBeforeMount(async () => {
  try {
    await carriersStore.fetchCarriers();
    //filteredCarriers.value = carriersStore.carriers;
    filteredCarriers.value = carriersStore.carriers.map((carrier) => ({
      ...carrier,
      approved: Boolean(carrier.approved),
    }));

    console.log(filteredCarriers.value);
    
  } catch (error) {
    toastStore.showToastNotification("Error fetching carriers:", error);
  } finally {
    isLoading.value = false;
  }
});

watch(nameFilter, (newValue) => {
  filteredCarriers.value = newValue
    ? carriersStore.carriers.filter(
      (item) => item.name.toLowerCase() === newValue.toLowerCase()
    )
    : carriersStore.carriers;
});
// Watch for changes in the nameInput and update name suggestions accordingly
watch(nameInput, (newValue) => {
  if (!newValue) {
    nameFilter.value = "";
  }
});

const getNameSuggestions = () => {
  nameSuggestions.value = [...new Set(carriersStore.carriers.map((app) => app.name))]
    .filter((name) => name.toLowerCase().includes(nameInput.value.toLowerCase()));
};

const selectName = (name) => {
  nameFilter.value = name;
  nameInput.value = name;
  nameSuggestions.value = [];
};

const toggleDetails = (item) => {
  if (details.value.includes(item.uid)) {
    details.value = details.value.filter((_item) => _item !== item.uid);
  } else {
    details.value.push(item.uid);
  }
};

const hideNameDropdown = () => {
  setTimeout(() => (nameSuggestions.value = []), 200);
};

const onToggleApprovedCarrier = async ({ approved, itemId, name }) => {
  const carrierStore = useCarrierStore();
  const toastStore = useToastStore();
  isLoading.value = true;

  try {
    await carrierStore.updateCarrierApproval(itemId, approved);

    const approvedLabel = approved === 1 || approved === true ? 'approved' : 'not approved';

    toastStore.showToastNotification(
      "Success",
      `Carrier "${name}" approval updated to ${approvedLabel}`
    );
  } catch (error) {
    toastStore.showToastNotification(
      "Error updating carrier approval",
      error?.response?.data?.message || error.message || String(error)
    );
  } finally {
    isLoading.value = false;
  }
};

const columns = [
  { key: 'show_details', label: '', filter: false, sorter: false, _style: { width: '5%' } },
  { key: 'name', label: 'Name', filter: false, sorter: true, _style: { width: '20%' } },
  { key: 'uid', label: 'UID', filter: false, sorter: true, _style: { width: '10%' } },
  { key: 'approved', label: 'Approved', filter: false, sorter: true, _style: { width: '15%' } },
];
</script>

<template>
  <div class="my-2 d-flex gap-3">
    <div class="position-relative w-50">
      <CFormInput v-model="nameInput" placeholder="Filter by Name" @input="getNameSuggestions"
        @focus="getNameSuggestions" @blur="hideNameDropdown" />
      <div v-if="nameSuggestions.length" class="dropdown-suggestions">
        <div v-for="(name, index) in nameSuggestions" :key="index" @mousedown.prevent="selectName(name)"
          class="dropdown-item">
          {{ name }}
        </div>
      </div>
    </div>
  </div>

  <CSmartTable :activePage="1" columnFilter :columns="columns" clickableRows :items="filteredCarriers"
    :itemsPerPage="20" itemsPerPageSelect :itemsPerPageOptions="[20, 50, 100]" pagination columnSorter
    :pagination="{ external: true }" :tableBodyProps="{
      className: 'align-middle',
    }" :tableProps="{
      striped: true,
      hover: true,
    }" :loading="isLoading" @row-click="toggleDetails">
    <template #show_details="{ item }">
      <td class="py-2">
        <CIcon :icon="details.includes(item.uid)
            ? 'cil-chevron-bottom'
            : 'cil-chevron-right'
          " size="lg" class="text-primary cursor-pointer" />
      </td>
    </template>

    <template #details="{ item }">
      <CCollapse :visible="details.includes(item.uid)">
        <div class="p-3">
          <h3>Providers:</h3>
          <CTable hover>
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell>Name</CTableHeaderCell>
                <CTableHeaderCell>Short Name</CTableHeaderCell>
                <CTableHeaderCell>Reference</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              <CTableRow v-for="provider in item.providers" :key="provider.uid">
                <CTableDataCell>{{ provider.name }}</CTableDataCell>
                <CTableDataCell>{{ provider.shortName }}</CTableDataCell>
                <CTableDataCell>{{ provider.reference }}</CTableDataCell>
              </CTableRow>
            </CTableBody>
          </CTable>
        </div>
      </CCollapse>
    </template>

    <template #approved="{ item }">
      <td @click.stop>
        <ApprovedSwitch
          v-model="item.approved"
          :itemId="item.uid"
          :name="item.name"
          @change="onToggleApprovedCarrier"
        />
      </td>
    </template>
  </CSmartTable>
</template>

<style scoped>
.dropdown-suggestions {
  position: absolute;
  z-index: 1000;
  max-height: 200px;
  overflow-y: auto;
  width: 100%;
  background-color: white;
  border: 1px solid #ccc;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.dropdown-item {
  cursor: pointer;
  padding: 8px 16px;
}

.dropdown-item:hover {
  background-color: #f0f0f0;
}
</style>
