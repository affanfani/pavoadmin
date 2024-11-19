<script setup>
const props = defineProps({
  fileData: {
    type: Object || null ,
    // required: true,
  },
});

</script>

<template>
  <CRow >
    <CCol v-if="!fileData">
      <CAlert  color="info">No files available</CAlert>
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
            <CListGroupItem>
              <CRow>
                <!-- Truncate file name and show full name in a tooltip -->
                <CCol class="w-25 text-center">
                    {{ fileData.name }}
                </CCol>
                <CCol class="text-center">
                    <p>Signed PFA</p>
                </CCol>
                <CCol class="w-25 text-center">{{
                  new Date(fileData.createdAt)
                    .toLocaleString("en-US", {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                    })
                    .replace(",", "")
                }}</CCol>
                <CCol class=" w-25 text-center">
                  <a
                    :href="fileData.url ? fileData.url : null"
                    target="_blank"
                    color="primary"
                  >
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
