<script setup>
import { ref, reactive, watch } from "vue";
import GenericLoader from "../Loader/GenericLoader.vue";


const props = defineProps({
    isVisible: { type: Boolean, default: false },
    title: { type: String, default: "Add a New Agent" },
    mode: { type: String, default: "add" },
    userData: { type: Object, default: () => ({}) },
    isLoading: Boolean,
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
// Pre-fill data when editing
watch(
  () => [props.isVisible, props.mode, props.userData],
  ([visible, mode, userData]) => {
    if (!visible) return;

    if (mode === "edit" && userData && Object.keys(userData).length) {
      Object.assign(newUser, userData);
    } else if (mode === "add") {
      Object.assign(newUser, {
        name: "",
        email: "",
        role: "3",
        status: "true",
      });
    }
  },
  { immediate: true }
);
// 
const handleSave= async () => {
    errorMessage.value = "";

    try {
        isLoading.value = true;

        const normalizedUser = {
            ...newUser,
            deleted_at: newUser.status === "false" || newUser.status === false ? true : null,
            mode: props.mode,
        };

        emit("save", normalizedUser);

        if (props.mode === "add") {
            Object.assign(newUser, {
                name: "",
                email: "",
                role: "3",
                status: "true",
            });    
        }    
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
                <CModalTitle>
                    {{ props.mode === "edit" ? "Edit Agent" : "Add a New Agent" }}
                </CModalTitle>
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
                    <CFormSelect id="userStatus" v-model="newUser.status" required placeholder="Status">
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </CFormSelect>
                </div>
            </CModalBody>
            <CModalFooter>
                <CButton color="warning" @click="$emit('close')" :disabled="isLoading">
                    Close
                </CButton>
                <CButton color="primary" @click="handleSave" :disabled="props.isLoading">
                    <span v-if="props.isLoading">
                        {{ props.mode === "edit" ? "Updating..." : "Saving..." }}
                    </span>
                    <span v-else>
                        {{ props.mode === "edit" ? "Edit Agent" : "Add a New Agent" }}
                    </span>
                </CButton>
            </CModalFooter>
        </CForm>
    </CModal>
</template>
