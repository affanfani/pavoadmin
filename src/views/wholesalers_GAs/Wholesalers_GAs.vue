<script setup>
import { ref, onBeforeMount, watch } from "vue";
import { useWholesalersGAsStore } from "@/stores/Wholesalers-GAs";
import { useToastStore } from "@/stores/toastStore";
import { getAddressByRef } from "../../utils/addressAutoComplete";
import UsaStates from "@/assets/json/US-states.json";

const wholesalersGAsStore = useWholesalersGAsStore();
const toastStore = useToastStore();

const isLoading = ref(true);
const nameInput = ref("");
const nameFilter = ref("");
const nameSuggestions = ref([]);
const details = ref([]);
const filteredWholesalers = ref([]);
const showModal = ref(false)
const AddressRefs = ref({
  AddressAutocomplete: "",
  AddressCity: "",
  AddressState: "",
  AddressZip: ""
});
const WholesalerData = ref({
  name: "",
  address: {
    address1: "",
    city: "",
    state: "",
    zip: "",
  }
})
const stateInput = ref("");
const filteredStates = ref([]); 

// Fetch wholesalers data on mount
onBeforeMount(async () => {
  try {
    await wholesalersGAsStore.fetchWholesalersGAs();
    filteredWholesalers.value = wholesalersGAsStore.wholesalersGAs;
  } catch (error) {
    toastStore.showToastNotification("Error fetching wholesalers/GAs:", error);
  } finally {
    isLoading.value = false;
  }
});

// Watch for changes in nameFilter and update the filtered list
watch(nameFilter, (newValue) => {
  filteredWholesalers.value = newValue
    ? wholesalersGAsStore.wholesalersGAs.filter(
      (item) => item.name.toLowerCase() === newValue.toLowerCase()
    )
    : wholesalersGAsStore.wholesalersGAs;
});

// Watch for changes in the nameInput and update name suggestions accordingly
watch(nameInput, (newValue) => {
  if (!newValue) {
    nameFilter.value = "";
  }
});

// Generate unique name suggestions based on input
const getNameSuggestions = () => {
  nameSuggestions.value = [...new Set(wholesalersGAsStore.wholesalersGAs.map((app) => app.name))]
    .filter((name) => name.toLowerCase().includes(nameInput.value.toLowerCase()));
};

// Select a name from the dropdown
const selectName = (name) => {
  nameFilter.value = name;
  nameInput.value = name;
  nameSuggestions.value = [];
};

// Toggle details visibility
const toggleDetails = (item) => {
  details.value.includes(item.uid)
    ? details.value.splice(details.value.indexOf(item.uid), 1)
    : details.value.push(item.uid);
};

// Toggle details approved visibility
const onToggleApproved = (item) => {  
  toastStore.showToastNotification(
    `Wholesaler ${item.name} has been ${item.approved ? 'approved' : 'disapproved'}.`
  );
  /*try {
    const updatedApproved = item.approved;

    // Aquí haces la llamada al backend (ajusta la URL según tu API)
    const response = await fetch(`/api/wholesalers/${item.uid}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ approved: updatedApproved }),
    });

    if (!response.ok) {
      throw new Error("Error updating approved status");
    }

    toastStore.showToastNotification(
      `Wholesaler ${item.name} has been ${updatedApproved ? 'disapproved' : 'approved'}.`
    );
  } catch (error) {
    // Si algo falla, revertimos el cambio local para mantener coherencia
    item.approved = !item.approved;
    toastStore.showToastNotification(
      `Error updating ${item.name}'s status: ${error.message}`,
      "danger"
    );
  }*/
  // await endpoint.updateApprovedStatus(item.uid, item.approved);
};


const columns = [
  { key: 'show_details', label: '', filter: false, sorter: false, _style: { width: '5%' } },
  { key: 'name', label: 'Name', filter: false, sorter: true, _style: { width: '20%' } },
  { key: 'uid', label: 'UID', filter: false, sorter: true, _style: { width: '10%' } },
  { key: 'approved', label: 'Approved', filter: false, sorter: true, _style: { width: '15%' } },
];

const hideNameDropdown = () => {
  setTimeout(() => (nameSuggestions.value = []), 200);
};

// create wholesalers/GAs
const openModal = () => {
  showModal.value = true;
  // handleAddressAutocomplete();
};

// Call the address autocomplete utility function on modal open
// const handleAddressAutocomplete = () => {
//   getAddressByRef(AddressRefs.value, "WholesalerAddressAutocompleteInput");
// };

// filter the states
const clearFilteredStates = () => {
  setTimeout(() => {
    filteredStates.value = [];
  }, 200);
}

// searchable input states
watch(stateInput, (val) => {
  if (!val) {
    filteredStates.value = [];
    return;
  }

  filteredStates.value = UsaStates.filter((state) =>
    state.text.toLowerCase().includes(val.toLowerCase()) ||
    state.value.toLowerCase().includes(val.toLowerCase())
  );
});

const selectState = (state) => {
  AddressRefs.value.AddressState = state.value;
  stateInput.value = state.text;
  filteredStates.value = [];
};

// create wholesalersGA
const createWholesalersGA = async () => {
  if (
    !WholesalerData.value.name.trim() ||
    !AddressRefs.value.AddressAutocomplete.trim() ||
    !AddressRefs.value.AddressCity.trim() ||
    !AddressRefs.value.AddressState.trim() ||
    !AddressRefs.value.AddressZip.trim()
  ) {
    console.warn("Please fill all fields values.")
    return;
  }
  try {
    isLoading.value = true;
    WholesalerData.value.address = {
      address1: AddressRefs.value.AddressAutocomplete,
      city: AddressRefs.value.AddressCity,
      state: AddressRefs.value.AddressState,
      zip: AddressRefs.value.AddressZip
    };
    await wholesalersGAsStore.createWholesalersGA(WholesalerData.value);
  } catch (e) {
    toastStore.showToastNotification("Error creating WholesalersGAs:", e.message || e);
  } finally {
    await wholesalersGAsStore.fetchWholesalersGAs();
    filteredWholesalers.value = wholesalersGAsStore.wholesalersGAs;
    
    // resetting the values
    WholesalerData.value = {
      name: "",
      address: {
        address1: "",
        city: "",
        state: "",
        zip: ""
      }
    };

    AddressRefs.value = {
      AddressAutocomplete: "",
      AddressCity: "",
      AddressState: "",
      AddressZip: ""
    };

    stateInput.value = ""

    showModal.value = false;
    isLoading.value = false;
  }
};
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
    <CButton class="btn-primary" @click="openModal">Add Wholesaler/GA</CButton>
  </div>

  <CSmartTable :activePage="1" columnFilter :columns="columns" clickableRows :items="filteredWholesalers"
    :itemsPerPage="20" itemsPerPageSelect :itemsPerPageOptions="[20, 50, 100]" pagination
    :pagination="{ external: true }" :tableBodyProps="{ className: 'align-middle' }"
    :tableProps="{ striped: true, hover: true }" :loading="isLoading" @row-click="toggleDetails" columnSorter>
    <template #show_details="{ item }">
      <td class="py-2">
        <CIcon :icon="details.includes(item.uid) ? 'cil-chevron-bottom' : 'cil-chevron-right'" size="lg"
          class="text-primary cursor-pointer" />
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
          @change="onToggleApproved"
        />
      </td>
    </template>
  </CSmartTable>

  <!-- create Carrier Modal -->
  <CModal alignment="center" backdrop="static" :visible="showModal" @close="() => { showModal = false }">
    <CModalHeader>
      <CModalTitle>Add new Wholesaler or General Agent</CModalTitle>
    </CModalHeader>

    <CModalBody>
      <div>
        <!-- company Name -->
        <div class="mb-2 d-flex align-items-center">
          <CFormLabel class="me-2 mb-0" style="min-width: 150px;">Wholesaler/GA:</CFormLabel>
          <CFormInput type="text" v-model="WholesalerData.name" />
        </div>

        <!-- Address fields -->
        <div class="mb-2 d-flex align-items-center">
          <CFormLabel class="me-2 mb-0" style="min-width: 150px;">Address:</CFormLabel>
          <CFormInput type="text" v-model="AddressRefs.AddressAutocomplete" id="WholesalerAddressAutocompleteInput" />
        </div>
        <div class="mb-2 d-flex align-items-center">
          <CFormLabel class="me-2 mb-0" style="min-width: 150px;">City:</CFormLabel>
          <CFormInput type="text" v-model="AddressRefs.AddressCity" />
        </div>

        <!-- states -->
        <div class="d-flex align-items-center mb-3" style="min-width: 150px;">
          <CFormLabel class="me-2 mb-0" style="min-width: 150px;">State:</CFormLabel>
          <div class="position-relative w-100">
            <CFormInput v-model="stateInput" placeholder="Select a state" style="min-width: 150px;"
              @focus="filteredStates = UsaStates" @blur="clearFilteredStates" />
            <div v-if=" filteredStates.length"
              class="dropdown-suggestions position-absolute bg-white border rounded w-100 zindex-dropdown">
              <div v-for="(state, index) in filteredStates" :key="index" @mousedown.prevent="selectState(state)"
                class="dropdown-item" style="cursor: pointer;">
                {{ state.text }}
              </div>
          </div>
        </div>
      </div>

      <!-- Zip code -->
      <div class="mb-2 d-flex align-items-center">
        <CFormLabel class="me-2 mb-0" style="min-width: 150px;">Zip Code:</CFormLabel>
        <CFormInput type="text" v-model="AddressRefs.AddressZip" />
      </div>
      </div>
    </CModalBody>

    <CModalFooter>
      <CButton color="primary" :disabled="isLoading" @click="createWholesalersGA">
        Save
      </CButton>
    </CModalFooter>
  </CModal>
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
