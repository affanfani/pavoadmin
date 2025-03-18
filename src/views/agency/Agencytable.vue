<script setup>
import { ref, onBeforeMount, computed, h } from "vue";
import { useAgencyStore } from "../../stores/agencyStore";
import { useToastStore } from "../../stores/toastStore";
import { useRouter } from 'vue-router';
import { CDropdown, CDropdownToggle, CDropdownMenu, CDropdownItem, CFormInput } from '@coreui/vue-pro';

const router = useRouter();

// Store instance
const agencyStore = useAgencyStore();
const toastStore = useToastStore();

// Reactive state for loading
const isLoading = ref(true);

// Reactive state for name filter
const nameFilter = ref('');
const uniqueNames = ref([]);
const isDropdownOpen = ref(false); 

// Fetch agencies on component mount
onBeforeMount(async () => {
  try {
    await agencyStore.fetchAllAgencies();

    // Extract unique names for suggestions
    uniqueNames.value = [...new Set(agencyStore.allAgencies.map(agency => agency.name))].sort();
  } catch (error) {
    toastStore.showToastNotification("Error fetching agencies:", error);
  } finally {
    isLoading.value = false;
  }
});

// Computed property for filtered agencies
const filteredAgencies = computed(() => {
  return agencyStore.allAgencies.filter(agency =>
    !nameFilter.value ||
    agency.name.toLowerCase().includes(nameFilter.value.toLowerCase())
  );
});

// Method to handle the approval switch change
const handleApprovalChange = async (agencyId, isApproved) => {
  try {
    await agencyStore.updateAgencyApproval(agencyId, isApproved);
  } catch (error) {
    toastStore.showToastNotification("Error updating agency approval:", error);
  }
};

function handleDetails(id) {
  router.push({ name: 'Agencies Details', params: { id } });
}

// Custom name filter with suggestions
const nameFilterComponent = (values, onChange) => {
  return h('div', { class: 'position-relative' }, [
    h(CFormInput, {
      type: 'text',
      placeholder: 'Search agency name',
      value: nameFilter.value,
      onInput: (e) => {
        const inputValue = e.target.value;
        nameFilter.value = inputValue;
        onChange(inputValue);
        isDropdownOpen.value = true;
      }
    }),
    // Suggestions dropdown
    nameFilter.value && uniqueNames.value.length > 0 && isDropdownOpen.value ?
      h('div', {
        class: 'position-absolute bg-white border rounded shadow-sm',
        style: 'z-index: 1000; max-height: 200px; overflow-y: auto; width: 100%;'
      }, [
        ...uniqueNames.value
          .filter(name =>
            name.toLowerCase().includes(nameFilter.value.toLowerCase())
          )
          .map(name =>
            h('div', {
              class: 'dropdown-item cursor-pointer p-2 hover:bg-light',
              onClick: () => {
                nameFilter.value = name;
                onChange(name);
                isDropdownOpen.value = false; 
              }
            }, name)
          )
      ]) : null
  ]);
};

// Define columns
const columns = [
  { key: 'id', label: '#', filter: false, _style: { width: '5%' }, sorter: false },
  { key: 'name', label: 'Name', filter: nameFilterComponent, _style: { width: '20%' } },
  { key: 'city', label: 'City', filter: true, _style: { width: '15%' } },
  { key: 'state', label: 'State', filter: true, _style: { width: '10%' } },
  {
    key: 'hasEOFile', label: 'Has E&O File', _style: { width: '15%' },
    filter: (values, onChange) => {
      return h('div', {}, [
        h(CDropdown, null, {
          default: () => [
            h(CDropdownToggle, null, { default: () => 'Filter EO file' }),
            h(CDropdownMenu, {
              size: 'sm',
              color: 'primary',
              variant: 'input-group',
            }, {
              default: () => [
                h(CDropdownItem, {
                  onClick: () => onChange('')
                }, { default: () => 'All' }),
                h(CDropdownItem, {
                  onClick: () => onChange(true)
                }, { default: () => 'Yes' }),
                h(CDropdownItem, {
                  onClick: () => onChange(false)
                }, { default: () => 'No' })
              ]
            })
          ]
        })
      ])
    }
  },
  { key: 'signupDate', label: 'Signup Date', filter: false, _style: { width: '15%' } },
  {
    key: 'approved', label: 'Approved', _style: { width: '15%' },
    filter: (values, onChange) => {
      return h('div', {}, [
        h(CDropdown, null, {
          default: () => [
            h(CDropdownToggle, null, { default: () => 'Filter Approved' }),
            h(CDropdownMenu, {
              size: 'sm',
              color: 'primary',
              variant: 'input-group',
            }, {
              default: () => [
                h(CDropdownItem, {
                  onClick: () => {
                    onChange('');
                  }
                }, { default: () => 'All' }),
                h(CDropdownItem, {
                  onClick: () => onChange(true)
                }, { default: () => 'Yes' }),
                h(CDropdownItem, {
                  onClick: () => onChange(false)
                }, { default: () => 'No' })
              ]
            })
          ]
        })
      ])
    }
  },
  { key: 'actions', label: '', filter: false, _style: { width: '5%' }, sorter: false },
];
</script>

<template>
  <CSmartTable :columns="columns" :items="filteredAgencies" :itemsPerPage="20" itemsPerPageSelect
    :itemsPerPageOptions="[20, 50, 100]" columnFilter columnSorter pagination :tableProps="{
      striped: true,
      hover: true,
      responsive: true,
    }" :loading="isLoading" :tableBodyProps="{
      className: 'align-middle text-center',
    }">
    <template #hasEOFile="{ item }">
      <td class="text-center">{{ item.hasEOFile ? 'Yes' : 'No' }}</td>
    </template>

    <template #approved="{ item }">
      <td class="text-center">
        <div class="form-check form-switch d-flex justify-content-center">
          <input class="form-check-input mx-2" type="checkbox" role="switch" :id="'flexSwitchCheckChecked-' + item.id"
            :checked="item.approved" @change="handleApprovalChange(item.id, $event.target.checked)" />
          {{ item.approved ? "Yes" : "No" }}
        </div>
      </td>
    </template>
    <template #signupDate="{ item }">
      <td class="text-center">{{ new Date(item.signupDate).toLocaleDateString('en-US', {
        year: 'numeric', month:
          '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC'
      }).replace(',',
        '')}}</td>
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

<style scoped>
.cursor-pointer {
  cursor: pointer;
}

.hover\:bg-light:hover {
  background-color: #f8f9fa;
}
</style>