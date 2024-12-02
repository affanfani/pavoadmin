<script setup>
const props = defineProps({
    providerData: {
        type: Object,
        required: true,
    },
})
</script>
<template>
    <div class="container my-2 border">
        <CTable responsive striped hover>
            <CTableHead>
                <CTableRow>
                    <CTableHeaderCell class="text-center" scope="col">#</CTableHeaderCell>
                    <CTableHeaderCell class="text-center" scope="col">Provider Name</CTableHeaderCell>
                    <CTableHeaderCell class="text-center" scope="col">Short Name</CTableHeaderCell>
                    <CTableHeaderCell class="text-center" scope="col"> Status</CTableHeaderCell>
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
