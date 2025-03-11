<script setup>
import { ref, onBeforeMount, computed, h } from "vue";
import { useAgencyStore } from "../../stores/agencyStore";
import { useToastStore } from "../../stores/toastStore";
import { useRouter } from 'vue-router';
import { CDropdown, CDropdownToggle, CDropdownMenu, CDropdownItem } from '@coreui/vue-pro';

const router = useRouter();

// Store instance
const agencyStore = useAgencyStore();
const toastStore = useToastStore();

// Reactive state for loading
const isLoading = ref(true);

// Fetch agencies on component mount
onBeforeMount(async () => {
  try {
    await agencyStore.fetchAllAgencies();
  } catch (error) {
    toastStore.showToastNotification("Error fetching agencies:", error);
  } finally {
    isLoading.value = false;
  }
});

// Computed property for all agencies
const allAgencies = computed(() => agencyStore.allAgencies);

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

// Define columns
const columns = [
  { key: 'id', label: '#', filter: false, _style: { width: '5%' }, sorter: false },
  { key: 'name', label: 'Name', filter: true, _style: { width: '20%' } },
  { key: 'city', label: 'City', filter: true, _style: { width: '15%' } },
  { key: 'state', label: 'State', filter: true, _style: { width: '10%' } },
  { key: 'hasEOFile', label: 'Has E&O File', _style: { width: '15%' },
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
  { key: 'approved', label: 'Approved', _style: { width: '15%' },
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
  <CSmartTable
    :columns="columns"
    :items="allAgencies"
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
    <template #hasEOFile="{ item }">
      <td class="text-center">{{ item.hasEOFile ? 'Yes' : 'No' }}</td>
    </template>

    <template #approved="{ item }">
      <td class="text-center">
        <div class="form-check form-switch d-flex justify-content-center">
          <input
            class="form-check-input mx-2"
            type="checkbox"
            role="switch"
            :id="'flexSwitchCheckChecked-' + item.id"
            :checked="item.approved"
            @change="handleApprovalChange(item.id, $event.target.checked)"
          />
          {{ item.approved ? "Yes" : "No" }}
        </div>
      </td>
    </template>
    <template #signupDate="{ item }">
      <td class="text-center">{{ new Date(item.signupDate).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' }).replace(',', '')}}</td>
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