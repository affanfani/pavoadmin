<script setup>
import { onMounted, ref, watch } from 'vue';
import { useApplicationStore } from '../../stores/applicationStore';
import { useToastStore } from '../../stores/toastStore';
import ConfirmationPopup from "../../components/popup/ConfirmationPopup.vue";

const isPopupVisible = ref(false);
const fileToDelete = ref(null);
const localFiles = ref([]);
const replaceInput = ref(null);
const fileIdToReplace = ref(null);


const applicationStore = useApplicationStore();
const toastStore = useToastStore();

const props = defineProps({
  fileData: {
    type: Array,
    default: () => [],
  },
  applicationId: {
    type: [String, Number],
    required: true,
  },
  applicationUid: {
    type: [String],
    required: true,   
  }
});

watch(
  () => props.fileData,
  (newVal) => {
    if (newVal.length) {
      console.log("Files arrived, first URL:", newVal[0]?.url);
    } else {
      console.log("fileData is empty");
    }
  },
  { immediate: true, deep: true }
);

watch(
  () => props.applicationId,
  (newVal) => {
    console.log("watch - applicationId in Files changed to:", newVal);
  },
  { immediate: true }
);

watch(() => props.fileData, (newVal) => {
  if (newVal && newVal.length) {
    localFiles.value = newVal.map(file => ({ ...file }));
  }
}, { immediate: true });


// File type options
const fileTypeOptions = [
  'Broker communication',
  'Signed PFA',
  'Dec Page / Invoice',
  'Policy',  
  'Insured communication',
  'Finance company communication',
  'Payment',
  'Cancellation',
  'Other'
];

const fileInput = ref(null);

// Trigger file upload using the ref
const triggerFileUpload = () => {
  fileInput.value?.click();
};
//
onMounted(async() => {
  await buildLocalFiles(); 
})
// Handle file selection
const handleFileChange = (event) => {
  const selectedFile = event.target.files[0];
  addFile(selectedFile);
};

// Add file to the list (stub logic for now)
const addFile = async (file) => {
  if (file) {
    try {
       const uploadedFile = await applicationStore.saveFile(props.applicationId, file);

      if (uploadedFile && uploadedFile.id) {        
        localFiles.value.push({
          id: uploadedFile.id,
          name: uploadedFile.name,
          fileType: uploadedFile.type || "Other",
          createdAt: uploadedFile.createdAt || new Date().toISOString(),
          url: uploadedFile.url,
          isEditable: true, 
        });
      }
      await applicationStore.fetchApplicationDetailsByUid(props.applicationUid);
      await buildLocalFiles();

    } catch (error) {
      console.error("Error subiendo archivo:", error);
    } 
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
const extractKeyFromUrl = (url) => {
  const baseUrl = "https://prod-pavo-portal-uploads.s3.amazonaws.com/";
  return url.replace(baseUrl, "").split("?")[0];
}

// Replace a file
const replace = async (file) => { 
  if (!file || !file.name) {    
    return;
  }

  // Trigger the replacement
  replaceInput.value?.click();
  fileIdToReplace.value = file;
};
// Handler when the user selects the file
const handleReplaceChange = async (event) => {
  const newFile = event.target.files[0];
  if (!newFile || !fileIdToReplace.value) return;

  const oldFile = fileIdToReplace.value;  
  const original_key = extractKeyFromUrl(oldFile.url)

  try {
    await applicationStore.replaceApplicationFile(oldFile.id, props.applicationUid, original_key, oldFile.fileType, newFile);
    // Refresh applicationDetails by applicationUid
    if (props.applicationUid) {
      await applicationStore.fetchApplicationDetailsByUid(props.applicationUid);
      await buildLocalFiles();
    }

    fileIdToReplace.value = null;
    replaceInput.value.value = null;  
  } catch (error) {    
    toastStore.showToastNotification(
      "Error", 
      "Failed to replace file", 
      "error"
    );
  }
};
// Delete a file
const deleteFile = async (file) => { 
  if (file.id) {    
    try {      
      await applicationStore.deleteApplicationFile(file.id)
      await applicationStore.fetchApplicationDetailsByUid(props.applicationUid) 
      await buildLocalFiles();         
    } catch (error) {
      toastStore.showToastNotification("Error", "Failed to delete file", "error")
    }    
  } 
}
// Open confirmation popup
const confirmDeleteFile  = async(file) => {
  fileToDelete.value = file
  isPopupVisible.value = true;  
}
// Handle the confirmation result
const handleConfirmation = async(isConfirmed) => {
  isPopupVisible.value = false;
  if (isConfirmed && fileToDelete.value) {
    await deleteFile(fileToDelete.value);
    fileToDelete.value = null;
  }
}
// Download File
const downloadFile = (file) => {
  if (!file?.url) return;
  const url = `${file.url}?t=${Date.now()}`; 
  window.open(url, "_blank");
};
// Build Local Files 
const buildLocalFiles = async () => {
  const s3UploadsData = await applicationStore.getS3Uploads(props.applicationUid);
  console.log("S3 Uploads Data:", s3UploadsData);
  const bucketBaseUrl = "https://prod-pavo-portal-uploads.s3.amazonaws.com/";

  const mappedS3Files = (s3UploadsData || [])
    .filter(f => f.id)
    .map(f => ({
      id: f.id,
      name: f.filename,
      fileType: f.file_type === "SIGNED_PFA" ? "Signed PFA" : f.file_type,
      createdAt: f.uploaded_at,
      url: bucketBaseUrl + f.s3_path,
      isEditable: !(f.file_type === "SIGNED_PFA")
    }));

  const filteredLocalFiles = (props.fileData || []).filter(f => f.id || f.url);

  const mergedAll = [...filteredLocalFiles, ...mappedS3Files].filter(
    (file, index, self) =>
      index === self.findIndex(f => f.name === file.name)
  )
  .map(file => ({
    ...file,
    isEditable: file.id && !(file.fileType === "Signed PFA" && file.url && file.name.startsWith("FinanceAgreement_qt"))
  }));

  mergedAll.sort((a, b) => {
    if (a.fileType === "Signed PFA") return -1;
    if (b.fileType === "Signed PFA") return 1;
    return 0;
  });
  
  localFiles.value = mergedAll;  
  console.log("Built Local Files:", localFiles.value);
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
                <CCol class="text-center" :xs="5">Name</CCol>
                <CCol class="text-center" :xs="2">File Type</CCol>
                <CCol class="text-center" :xs="2">Created At</CCol>
                <CCol class="text-center" :xs="3">Actions</CCol>
              </CRow>
            </CListGroupItem>
            <CListGroupItem v-for="(file, index) in localFiles" :key="index">
              <CRow>
                <!-- Truncate file name and show full name in a tooltip -->
                <CCol class="text-center" :xs="5">
                  <span v-b-tooltip.hover :title="file.name">
                    {{ file.name.length > 30 ? file.name.substring(0, 27) + "..." : file.name }}
                  </span>
                </CCol>
                <CCol class="text-center" :xs="2">
                  <!-- Show dropdown only if file has an ID, otherwise just show text -->
                  <CFormSelect
                    v-if="file.id && file.isEditable"
                    :value="file.fileType || file.type"
                    @change="(e) => handleFileTypeChange(file.id, file.name, e.target.value)"
                    :options="fileTypeOptions"
                  />
                  <span v-else>{{ file.fileType || file.type }}</span>                  
                </CCol>
                <CCol class="text-center" :xs="2">{{
                  new Date(file.createdAt)
                  .toLocaleString("en-US", {
                  year: "numeric",
                  month: "2-digit",
                  day: "2-digit",
                  })
                  .replace(",", "")
                  }}</CCol>
                <CCol class="text-center" :xs="1"> 
                  <a 
                    :key="file.url + '_' + Date.now()" 
                    :href="`${file.url}`" 
                    target="_blank" 
                    color="primary"
                  >                      
                    Download
                  </a>
                </CCol>
                <CCol class="text-center" :xs="1">
                  <a href="javascript:void(0)" @click="replace(file)" color="primary">
                    Replace
                  </a>                  
                </CCol>
                <CCol class="text-center" :xs="1">
                  <a 
                    v-if="file.fileType != 'PFA' && file.fileType != 'Signed PFA' && file.fileType != 'SIGNED_PFA' || !file.name.startsWith('FinanceAgreement_qt')" 
                    href="javascript:void(0)" 
                    @click="confirmDeleteFile(file)" color="primary"
                  >
                    Delete
                  </a>
                </CCol>
              </CRow>
            </CListGroupItem>
          </CListGroup>
        </CCardBody>
      </CCard>
    </CCol>
    <input
      ref="replaceInput"
      type="file"
      class="d-none"
      @change="(e) => handleReplaceChange(e, file)"
    />
    <div class="d-flex justify-content-end">
      <!-- Hidden File Input -->
      <input ref="fileInput" type="file" class="d-none" @change="handleFileChange" />

      <!-- Upload Button -->
      <CButton color="primary" shape="rounded-0" @click="triggerFileUpload">
        Upload Files
      </CButton>
    </div>
  </CRow>

  <!-- CONFIRMATION POPUP -->
  <ConfirmationPopup :isVisible="isPopupVisible" @confirm="handleConfirmation" title="Are you sure?"
    message="You are about to delete this file, do you want to proceed?" />
</template>
