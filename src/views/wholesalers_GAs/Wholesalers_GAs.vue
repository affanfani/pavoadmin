<script setup>
import { computed, ref, onBeforeMount } from "vue";
import { useWholesalersGAsStore } from "@/stores/Wholesalers-GAs";

const wholesalersGAsStore = useWholesalersGAsStore();

onBeforeMount(async () => {
  await wholesalersGAsStore.fetchWholesalersGAs();
});

const wholesalersGAs = computed(() => wholesalersGAsStore.wholesalersGAs);
console.log("wholesalersGAs", wholesalersGAs.value);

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
</script>

<template>
  <CSmartTable
    :activePage="1"
    columnFilter
    :columns="[
      { key: 'show_details', label: '', filter: false },
      { key: 'name', label: 'Name', filter: true, tdStyle: { width: '50%' } },
      { key: 'uid', label: 'UID', filter: false },
    ]"
    clickableRows
    :items="wholesalersGAs"
    :itemsPerPage="100"
    pagination
    :pagination="{ external: true }"
    :tableBodyProps="{
      className: 'align-middle',
    }"
    :tableProps="{
      striped: true,
      hover: true,
    }"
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
