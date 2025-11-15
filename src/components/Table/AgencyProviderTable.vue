<script setup>
import { reactive, watch } from "vue";

const props = defineProps({
    providerData: {
        type: Object,
        required: true,
    },
})

const emit = defineEmits(["edit-provider", "toggle-status"]);

const providers = reactive([]);

watch(
  () => props.providerData,
  (newVal) => {
    providers.length = 0; 
    newVal.forEach(p => {
      providers.push({
        ...p,
        approval_status_boolean: p.approval_status === "Approved"
      });
    });
  },
  { immediate: true }
);

const toggleProviderStatus = (provider) => {
  provider.approval_status = provider.approval_status_boolean ? "Approved" : "Not Approved";
  emit("toggle-status", provider);
};
</script>
<template>
    <div class="container my-2 border">
        <CTable responsive striped hover>
            <CTableHead>
                <CTableRow>
                    <CTableHeaderCell class="text-center" scope="col">#</CTableHeaderCell>
                    <CTableHeaderCell class="text-center" scope="col">Provider Name</CTableHeaderCell>
                    <CTableHeaderCell class="text-center" scope="col">Short Name</CTableHeaderCell>
                    <CTableHeaderCell class="text-center" scope="col">Status</CTableHeaderCell>
                    <CTableHeaderCell class="text-center" scope="col">Blacklisted</CTableHeaderCell>
                    <CTableHeaderCell class="text-center" scope="col"></CTableHeaderCell>
                </CTableRow>
            </CTableHead>
            <CTableBody>
                <CTableRow v-for="(provider, index) in providerData" :key="providerData.provider_uid">
                    <CTableHeaderCell class="text-center" scope="row">{{ index + 1 }}</CTableHeaderCell>
                    <CTableDataCell class="text-center">{{ provider.name }}</CTableDataCell>
                    <CTableDataCell class="text-center">{{ provider.short_name }}</CTableDataCell>
                    <CTableDataCell class="text-center">
                        <span
                            :class="{ 'text-success': provider.approval_status === 'Approved', 'text-danger': provider.approval_status !== 'Approved' }">
                            {{ provider.approval_status }}
                        </span>
                    </CTableDataCell>
                    <CTableDataCell class="text-center">
                        <CSwitch
                            v-model="provider.approval_status_boolean"
                            color="success"
                            :true-value="true"
                            :false-value="false"
                            @change="toggleProviderStatus(provider)"
                        />
                    </CTableDataCell>
                    <CTableDataCell class="text-center">
                        <a href="#" 
                            class="text-primary text-decoration-underline" 
                            @click.prevent="$emit('edit-provider', provider)">
                            Edit
                        </a>
                    </CTableDataCell>
                </CTableRow>
            </CTableBody>
        </CTable>
    </div>
</template>

<style scoped>
.text-success {
    color: green;
}

.text-danger {
    color: red;
}
</style>
