<script setup>
import { ref, onMounted, computed } from "vue";
import { useApplicationStore } from "../../stores/applicationStore";
import { useRoute } from "vue-router";

const applicationStore = useApplicationStore();
const route = useRoute();
const appUid = computed(() => route.params.application_uid);

// application_notes data from the store
const applicationNotes = computed(() => applicationStore.applicationNotes);
const isLoading = computed(() => applicationStore.isNotesLoading);

// Modal states
const showAddModal = ref(false);
const showDeleteModal = ref(false);
const newNoteText = ref("");
const isSubmitting = ref(false);
const noteToDelete = ref(null);

// Loader for modal
onMounted(async () => {
  await loadNotes();
});

// Methods
const loadNotes = async () => {
  // get notes
  await applicationStore.getNotes(appUid.value);
};

const openAddModal = () => {
  showAddModal.value = true;
  newNoteText.value = "";
};

const closeAddModal = () => {
  showAddModal.value = false;
  newNoteText.value = "";
};

const openDeleteModal = (noteId) => {
  noteToDelete.value = noteId;
  showDeleteModal.value = true;
};

const closeDeleteModal = () => {
  showDeleteModal.value = false;
  noteToDelete.value = null;
};

const saveNote = async () => {
  // post notes
  if (!newNoteText.value.trim()) return;
  
  isSubmitting.value = true;
  await applicationStore.saveNote(appUid.value, newNoteText.value);
  isSubmitting.value = false;
  
  // Close the modal and reload notes
  closeAddModal();
  await loadNotes();
};

const confirmDelete = async () => {
  if (!noteToDelete.value) return;
  
  await applicationStore.deleteNote(noteToDelete.value);
  // Close the modal and reload notes
  closeDeleteModal();
  await loadNotes();
};

const formatDate = (dateString) => {
  // formate the data 
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US");
};
</script>

<template>
  <div>
    <CRow v-if="applicationNotes && applicationNotes.length">
    <CCol cols="12">
      <CCard class="mt-4 mb-3 boxShadow cardPavo rounded shadow-lg w-100">
        <CCardHeader class="d-flex justify-content-between bg-primary text-white">
          <div class="float-start mt-1"><strong>Notes</strong></div>
        </CCardHeader>
        <CCardBody class="py-4 card-table">
          <CListGroup>
            <CListGroupItem class="bg-light">
              <CRow>
                <CCol class="text-center w-25"><strong>Author</strong></CCol>
                <CCol class="text-center w-25"><strong>Created At</strong></CCol>
                <CCol class="text-center w-40"><strong>Note Details</strong></CCol>
                <CCol class="text-center w-10"><strong>Action</strong></CCol>
              </CRow>
            </CListGroupItem>

            <CListGroupItem v-for="note in applicationNotes" :key="note.id">
              <CRow>
                <CCol class="text-center w-25">{{ note.created_by || "Agent Name" }}</CCol>
                <CCol class="text-center w-25">{{ formatDate(note.created_at) }}</CCol>
                <CCol class="text-center w-40">{{ note.description }}</CCol>
                <CCol class="text-center w-10">
                  <CButton 
                    color="danger" 
                    size="sm" 
                    variant="ghost"
                    @click="openDeleteModal(note.id)"
                    style="background-color: transparent; color: black; border: none;"
                    class="no-hover"
                  >
                    <CIcon icon="cil-trash" :style="{ color: 'black' }" />
                  </CButton>
                </CCol>
              </CRow>
            </CListGroupItem>
          </CListGroup>
        </CCardBody>
      </CCard>
    </CCol>
  </CRow>


  <CRow v-else>
    <CCol>
      <CAlert color="info" class="text-center">No notes available</CAlert>
    </CCol>
  </CRow>


  <CRow class="g-0 w-100">
    <CCol cols="12" class="d-flex justify-content-end mb-4">
      <CButton color="primary" @click="openAddModal" class="add-note-btn">
        Add Note
      </CButton>
    </CCol>
  </CRow>
    
    <!-- Add Note Modal -->
    <CModal 
      :visible="showAddModal"
      @close="closeAddModal"
      alignment="center"
      size="md"
    >
      <CModalHeader>
        <CModalTitle>Add a new note</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <CFormTextarea
          v-model="newNoteText"
          placeholder="Add a note"
          rows="4"
          :disabled="isSubmitting"
        />
      </CModalBody>
      <CModalFooter>
        <CButton 
          color="primary" 
          @click="saveNote"
          :disabled="isSubmitting || !newNoteText.trim()"
        >
          <CSpinner v-if="isSubmitting" size="sm" class="me-2" />
          Save
        </CButton>
      </CModalFooter>
    </CModal>
    
    <!-- Delete Confirmation Modal -->
    <CModal 
    :visible="showDeleteModal"
    @close="closeDeleteModal"
    alignment="center"
    size="md" 
  >
    <CModalHeader>
      <CModalTitle>Are you sure?</CModalTitle>
    </CModalHeader>
    <CModalBody>
      <p>Do you want to delete this note?</p>
    </CModalBody>
    <CModalFooter> 
      <CButton 
        color="warning"
        @click="closeDeleteModal"
        class="px-4 me-2"  
      >
        Close
      </CButton>
      <CButton 
        color="primary"
        @click="confirmDelete"
        class="px-4"
      >
        Continue
      </CButton>
    </CModalFooter>
  </CModal>
  </div>
</template>

<style scoped>
.card-table {
  min-height: 200px;
}

.boxShadow {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.cardPavo {
  background-color: #ffffff;
}

.notes-list {
  max-height: 300px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.notes-list::-webkit-scrollbar {
  width: 8px;
}

.notes-list::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 4px;
}

.add-note-btn {
  min-width: 100px;
}

.no-hover:hover {
  background-color: transparent !important;
  color: black !important;
  border: none !important;
}
</style>