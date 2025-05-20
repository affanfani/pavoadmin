<script setup>
import { ref } from 'vue';
import { useApplicationStore } from '../../stores/applicationStore';
import { useToastStore } from '../../stores/toastStore';
import { computed } from 'vue';



const applicationStore = useApplicationStore();
const toastStore = useToastStore();

const props = defineProps({
  fileData: {
    type: Array,
    default: () => [],
  },
  applicationId: {
    type: String,
  }
});

// File type options
const fileTypeOptions = [
  'PFA',
  'Signed PFA',
  'Dec Page / Invoice',
  'Policy',
  'Broker communication',
  'Insured communication',
  'Finance company communication',
  'Payment',
  'Cancellation',
  'Other'
];

const fileInput = ref(null);


const downloadUrl = computed(() => {
  const firstFile = props.fileData?.[0];
  if (firstFile?.url) {
    console.log ("the url is there")
    return firstFile.url;
  }

  // Fallback: get accepted quote
  const acceptedQuote = applicationStore.applicationDetails?.quotes?.find(q => q.status === 'accepted');
  if (acceptedQuote?.quoteUrl?.startsWith('http')) {
    return acceptedQuote.quoteUrl;
  }
  return null;
});

const effectiveFileType = computed(() => {
  const firstFile = props.fileData?.[0];
  
  // Force override if no actual file and accepted quote exists
  if (!firstFile?.url && applicationStore.applicationDetails?.quotes?.some(q => q.status === 'accepted')) {
    return 'PFA';
  }
  return firstFile?.fileType || '';
});

// Trigger file upload using the ref
const triggerFileUpload = () => {
  fileInput.value?.click();
};

// Handle file selection
const handleFileChange = (event) => {
  const selectedFile = event.target.files[0];
  addFile(selectedFile);
};

// Add file to the list (stub logic for now)
const addFile = async (file) => {
  if (file) {
    await applicationStore.saveFile(props.applicationId, file);
  }
};

// Log file data for debugging
console.log("File Data:", props.fileData);
console.log("Application ID:", props.applicationId);

// Handle file type change
const handleFileTypeChange = async (fileId, fileName, newFileType) => {
  console.log("Updating file type:", { fileId, fileName, newFileType });
  
  if (!fileName) {
    console.error("File name is missing");
    toastStore.showToastNotification(
      "Error",
      "Cannot update file type: File name is missing",
      "error"
    );
    return;
  }
  
  if (!props.applicationId) {
    console.error("Application ID is missing");
    toastStore.showToastNotification(
      "Error",
      "Cannot update file type: Application ID is missing",
      "error"
    );
    return;
  }
  
  try {
    // Call the API to update the file type
    await applicationStore.updateFileType(props.applicationId, fileName, newFileType);
  } catch (error) {
    console.error("Error updating file type:", error);
    toastStore.showToastNotification(
      "Error",
      "Failed to update file type: " + error.message,
      "error"
    );
  }
};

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
                <CCol class="w-25 text-center">
                  <!-- Show dropdown only if file has an ID, otherwise just show text -->
                  <CFormSelect
                    v-if="file.id"
                    :value="index === 0 ? effectiveFileType : (file.fileType || file.type)"
                    @change="(e) => handleFileTypeChange(file.id, file.name, e.target.value)"
                    :options="fileTypeOptions"
                  />
                  <span v-else>{{ index === 0 ? effectiveFileType : (file.fileType || file.type) }}</span>
                </CCol>
                <CCol class="w-25 text-center">{{
                  new Date(file.createdAt)
                  .toLocaleString("en-US", {
                  year: "numeric",
                  month: "2-digit",
                  day: "2-digit",
                  })
                  .replace(",", "")
                  }}</CCol>
                <CCol class="w-25 text-center">
                  <a 
                   v-if="index === 0 ? !!downloadUrl : !!file.url"
                   :href="index === 0 ? downloadUrl : file.url"
                    target="_blank"
                  >
                    Download
                  </a>
                  <span v-else class="text-muted">Not Available</span>
                </CCol>
              </CRow>
            </CListGroupItem>
          </CListGroup>
        </CCardBody>
      </CCard>
    </CCol>
    <div class="d-flex justify-content-end">
      <!-- Hidden File Input -->
      <input ref="fileInput" type="file" class="d-none" @change="handleFileChange" />

      <!-- Upload Button -->
      <CButton color="primary" shape="rounded-0" @click="triggerFileUpload">
        Upload Files
      </CButton>
    </div>
  </CRow>
</template>
