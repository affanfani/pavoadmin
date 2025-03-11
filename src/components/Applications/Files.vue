<script setup>
const props = defineProps({
  fileData: {
    type: Array,
    default: () => [],
  },
});

</script>

<template>
  <CRow>
    <CCol v-if="fileData.length === 0">
      <CAlert color="info">No files available</CAlert>
    </CCol>
    <CCol v-else>
      <CCard class="mt-4 mb-3 boxShadow cardPavo rounded shadow-lg w-100">
        <CCardHeader class="d-flex justify-content-between bg-primary text-white">
          <div class="float-start mt-1"><strong> Files </strong></div>
        </CCardHeader>
        <CCardBody class="py-4 card-table">
          <CListGroup>
            <CListGroupItem class="bg-light">
              <CRow>
                <CCol class="text-center w-25">Name</CCol>
                <CCol class="text-center w-25">File Type</CCol>
                <CCol class="text-center w-25">Created At</CCol>
                <CCol class="text-center w-25"></CCol>
              </CRow>
            </CListGroupItem>
            <CListGroupItem v-for="(file, index) in fileData" :key="index">
              <CRow>
                <!-- Truncate file name and show full name in a tooltip -->
                <CCol class="w-25 text-center">
                  <span v-b-tooltip.hover :title="file.name">
                    {{ file.name.length > 30 ? file.name.substring(0, 27) + "..." : file.name }}
                  </span>
                </CCol>
                <CCol class="w-25 text-center">{{ file.fileType }}</CCol>
                <CCol class="w-25 text-center">{{
                  new Date(file.createdAt)
                    .toLocaleString("en-US", {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                    })
                    .replace(",", "")
                }}</CCol>
                <CCol class=" w-25 text-center">
                  <a :href="file.url ? file.url : null" target="_blank" color="primary">
                    Download
                  </a>
                </CCol>
              </CRow>
            </CListGroupItem>
          </CListGroup>
        </CCardBody>
      </CCard>
    </CCol>
  </CRow>
</template>
