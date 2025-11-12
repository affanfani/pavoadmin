<script setup>
import { ref, reactive } from "vue";
import GenericLoader from "../Loader/GenericLoader.vue";


const props = defineProps({
    isVisible: { type: Boolean, default: false },
    title: { type: String, default: "Add a New Agent" },
    currentStatus: { type: String, required: true },
});

const emit = defineEmits(["close", "update"]);

const isLoading = ref(false);
const errorMessage = ref("");

// Add a neww user
const newUser = reactive({
    name: "",
    email: "",
    role: "3",
    status: "true", 
});

const handleSave= async () => {
    errorMessage.value = "";

    try {
        isLoading.value = true;
        emit("update", { ...newUser });
        newUser.name = "";
        newUser.email = "";
        newUser.role = "3";
        newUser.status = "true";
    } catch (error) {
        errorMessage.value = "Failed to save the new agent. Please try again.";
    } finally {
        isLoading.value = false;
    }
};
</script>

<template>
    <CModal alignment="center" scrollable :visible="isVisible" @close="$emit('close')">
        <CForm>
            <CModalHeader>
                <CModalTitle>{{ title }}</CModalTitle>
            </CModalHeader>
            <CModalBody v-if="isLoading">
                <GenericLoader loadingText="Saving..." />
            </CModalBody>
            <CModalBody v-else>
                <div class="mb-3">
                    <CFormInput id="agentName" v-model="newUser.name" required placeholder="Full Name" />
                </div>        
                <div class="mb-3">
                    <CFormInput id="userEmail" v-model="newUser.email" type="email" required placeholder="Email Address" />
                </div>
                <div class="mb-3">
                    <CFormSelect id="userRole" v-model="newUser.role" required placeholder="Role">
                        <option value="2">Agency Admin</option>
                        <option value="3">Agency Member</option>
                    </CFormSelect>
                </div>
                <div class="mb-3">
                    <CFormSelect id="userRole" v-model="newUser.status" required placeholder="Status">
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </CFormSelect>
                </div>
            </CModalBody>
            <CModalFooter>
                <CButton color="warning" @click="$emit('close')" :disabled="isLoading">
                    Close
                </CButton>
                <CButton color="primary" @click="handleSave"
                    :disabled="isLoading">
                    Add
                </CButton>
            </CModalFooter>
        </CForm>
    </CModal>
</template>
