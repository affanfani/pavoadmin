<script setup>
import { computed, ref, onBeforeMount, watch } from "vue";
import { useCarrierStore } from "@/stores/carriers";
import { useToastStore } from "@/stores/toastStore";
import { getAddressByRef } from "../../utils/addressAutoComplete";
import UsaStates from "@/assets/json/US-states.json";



const carriersStore = useCarrierStore();
const isLoading = ref(true);
const toastStore = useToastStore();

const nameInput = ref("");
const nameFilter = ref("");
const nameSuggestions = ref([]);
const details = ref([]);
const filteredCarriers = ref([]);
const showModal = ref(false)
const AddressRefs = ref({
  AddressAutocomplete: "",
  AddressCity: "",
  AddressState: "",
  AddressZip: ""
});
const carrierData = ref({
  insuranceCompany: "",
  address: {
  address1: "",
  city: "",
  state: "",
  zip: "",
}
})
const stateInput = ref("");
const filteredStates = ref([]); 

onBeforeMount(async () => {
  try {
<<<<<<< HEAD
<<<<<<< HEAD
    await carriersStore.fetchCarriers();    
    filteredCarriers.value = carriersStore.carriers.map((carrier) => ({
      ...carrier,
      approved: Boolean(carrier.approved),
    }));    
=======
    await carriersStore.fetchCarriers();
    //filteredCarriers.value = carriersStore.carriers;
    filteredCarriers.value = carriersStore.carriers.map((carrier) => ({
      ...carrier,
      approved: Boolean(carrier.approved),
    }));

    console.log(filteredCarriers.value);
    
>>>>>>> 778bbd0 (feat: Add event for service call update wholesalers)
=======
    await carriersStore.fetchCarriers();    
    filteredCarriers.value = carriersStore.carriers.map((carrier) => ({
      ...carrier,
      approved: Boolean(carrier.approved),
    }));    
>>>>>>> 60ffcdc (feat: Updates the status of the approved change column)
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
<<<<<<< HEAD
<<<<<<< HEAD
  const toastStore = useToastStore();
  isLoading.value = true;

  try {
    await carrierStore.updateCarrierApproval(itemId, approved);

    const approvedLabel = approved === 1 || approved === true ? 'approved' : 'not approved';

<<<<<<< HEAD
    toastStore.showToastNotification(
      "Success",
      `Carrier "${name}" approval updated to ${approvedLabel}`
=======
=======
  const toastStore = useToastStore();
>>>>>>> 32942c7 (feat: Correct url for request)
  isLoading.value = true;

  try {
    await carrierStore.updateCarrierApproval(itemId, approved);
    toastStore.showToastNotification(
      "Success",
      `Carrier "${name}" approval updated to ${approved}`
>>>>>>> f20c70f (feat:Integrate endpoint carriers api portal-api)
=======
    toastStore.showToastNotification(
      "Success",
      `Carrier "${name}" approval updated to ${approvedLabel}`
>>>>>>> 778bbd0 (feat: Add event for service call update wholesalers)
    );
  } catch (error) {
    toastStore.showToastNotification(
      "Error updating carrier approval",
      error?.response?.data?.message || error.message || String(error)
    );
  } finally {
    isLoading.value = false;
<<<<<<< HEAD
<<<<<<< HEAD
  }
=======
  }  
>>>>>>> f20c70f (feat:Integrate endpoint carriers api portal-api)
=======
  }
>>>>>>> 32942c7 (feat: Correct url for request)
};

const columns = [
  { key: 'show_details', label: '', filter: false, sorter: false, _style: { width: '5%' } },
  { key: 'name', label: 'Name', filter: false, sorter: true, _style: { width: '20%' } },
  { key: 'uid', label: 'UID', filter: false, sorter: true, _style: { width: '10%' } },
];

// create carriers
const openModal = () => {
  showModal.value = true;
  // handleAddressAutocomplete();
};

// Call the address autocomplete utility function on modal open
// const handleAddressAutocomplete = () => {
//   getAddressByRef(AddressRefs.value, "CarrierAddressAutocompleteInput");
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

// create carriers
const createCarrier = async () => {
  console.log("Creating carrier with data:", carrierData.value);
  console.log("AddressRefs:", AddressRefs.value);
  // Check if all fields are filled
  if (
    !carrierData.value.insuranceCompany.trim() ||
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
    carrierData.value.address = {
      address1: AddressRefs.value.AddressAutocomplete,
      city: AddressRefs.value.AddressCity,
      state: AddressRefs.value.AddressState,
      zip: AddressRefs.value.AddressZip
    };
    await carriersStore.createCarrier(carrierData.value);
  } catch (e) {
    toastStore.showToastNotification("Error creating carrier:", e.message || e);
  } finally {
    await carriersStore.fetchCarriers();

    // resetting the values
    carrierData.value = {
      insuranceCompany: "",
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
    <CButton class="btn-primary" @click="openModal">Add carriers</CButton>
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

  <!-- create Carrier Modal -->
  <CModal alignment="center" backdrop="static" :visible="showModal" @close="() => { showModal = false }">
    <CModalHeader>
      <CModalTitle>Add new Carrier</CModalTitle>
    </CModalHeader>

    <CModalBody>
      <div>
        <!-- company Name -->
        <div class="mb-2 d-flex align-items-center">
          <CFormLabel class="me-2 mb-0" style="min-width: 150px;">Insurance Company:</CFormLabel>
          <CFormInput type="text" v-model="carrierData.insuranceCompany" />
        </div>

        <!-- Address fields -->
        <div class="mb-2 d-flex align-items-center">
          <CFormLabel class="me-2 mb-0" style="min-width: 150px;">Address:</CFormLabel>
          <CFormInput type="text" v-model="AddressRefs.AddressAutocomplete" id="CarrierAddressAutocompleteInput" />
        </div>

        <!-- city -->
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
            <div v-if="filteredStates.length"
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
      <CButton color="primary" :disabled="isLoading" @click="createCarrier">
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
