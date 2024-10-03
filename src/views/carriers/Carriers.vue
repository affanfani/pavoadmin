<script setup>
import { computed, ref, onBeforeMount } from "vue";
import { useCarrierStore } from "@/stores/carriers";
import { useToastStore } from "@/stores/toastStore";

const carriersStore = useCarrierStore();
const isLoading = ref(true);
const toastStore = useToastStore();

onBeforeMount(async () => {
  try {
    await carriersStore.fetchCarriers();
  } catch (error) {
    toastStore.showToastNotification("Error fetching carriers:", error);
  } finally {
    isLoading.value = false;
  }
});

const carriers = computed(() => carriersStore.carriers);

const details = ref([]);

const toggleDetails = (item) => {
  if (details.value.includes(item.uid)) {
    details.value = details.value.filter((_item) => _item !== item.uid);
  } else {
    details.value.push(item.uid);
  }
};

// Row click handler to toggle details
const handleRowClick = (item) => {
  toggleDetails(item);
};

const columns = [
        { key: 'show_details', label: '', filter: false, sorter: false, _style: { width: '5%' } },
        { key: 'name', label: 'Name', filter: true, sorter: true, _style: { width: '20%' } },
        { key: 'uid', label: 'UID', filter: false, sorter: true, _style: { width: '10%' } },
      ]
</script>
<template>
    <CSmartTable
      :activePage="1"
      columnFilter
      :columns="columns"
      clickableRows
      :items="carriers"
      :itemsPerPage="20"
      itemsPerPageSelect
      :itemsPerPageOptions="[20, 50, 100]"
      pagination
      columnSorter
      :pagination="{ external: true }"
      :tableBodyProps="{
        className: 'align-middle',
      }"
      :tableProps="{
        striped: true,
        hover: true,
      }"
      :loading="isLoading"
      @row-click="handleRowClick" 
    >
      <template #show_details="{ item }">
        <td class="py-2">
          <CIcon
            :icon="
              details.includes(item.uid)
                ? 'cil-chevron-bottom'
                : 'cil-chevron-right'
            "
            size="lg"
            class="text-primary cursor-pointer"
          />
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
    </CSmartTable>
  </template>
