<script setup>
import { ref, reactive, watch, computed } from "vue";
import GenericLoader from "../Loader/GenericLoader.vue";


const props = defineProps({
    isVisible: { type: Boolean, default: false },
    title: { type: String, default: "Assign a Provider" },
    mode: { type: String, default: "add" },
    providerData: { type: Object, default: () => ({}) },
    providers: { type: Array, default: () => [] },
    isLoading: Boolean,
});

const emit = defineEmits(["close", "update"]);

const errorMessage = ref("");

// Add a neww user
const newProvider = reactive({
    name: "",
    owner_search_code: "",
    approval_status: "true", 
});
// Pre-fill data when editing
watch(
  () => [props.isVisible, props.mode, props.providerData],
  ([visible, mode, providerData]) => {
    if (!visible) return;

    if (mode === "edit" && providerData && Object.keys(providerData).length) {
      Object.assign(newProvider, providerData);
    } else if (mode === "add") {
      Object.assign(newProvider, {
        name: "",
        owner_search_code: "",
        approval_status: "true",
      });
    }
  },
  { immediate: true }
);
// Handle Save
const handleSaveProvider= async () => {
    errorMessage.value = "";

    if (!newProvider.name || !newProvider.owner_search_code || !newProvider.approval_status) {
        errorMessage.value = "All fields are required.";
        return;
    }
    
    try {
        props.isLoading = true;

        const normalizedProvider = {
            ...newProvider,
            deleted_at: newProvider.approval_status === "false" || newProvider.approval_status === false ? true : null,
            mode: props.mode,
        };

        emit("save", normalizedProvider);

        if (props.mode === "add") {
            Object.assign(newProvider, {
                name: "",
                owner_search_code: "",
                approval_status: "true",
            });    
        }    
    } catch (error) {
        errorMessage.value = "Failed to save the new agent. Please try again.";
    } finally {
        props.isLoading = false;
    }
};
</script>

<template>
    <CModal alignment="center" scrollable :visible="isVisible" @close="$emit('close')">
        <CForm>
            <CModalHeader>
                <CModalTitle>
                    {{ props.mode === "edit" ? "Edit Provider" : "Assign a Provider" }}
                </CModalTitle>
            </CModalHeader>
            <CModalBody v-if="isLoading">
                <GenericLoader loadingText="Saving..." />
            </CModalBody>
            <CModalBody v-else>
                <div class="mb-3">
                    <CFormSelect 
                        v-if="props.mode === 'add'"
                        id="provider" 
                        v-model="newProvider.name" 
                        required 
                        placeholder="Select Provider"
                    >
                        <option value="">Select a Provider</option>
                        <option 
                            v-for="provider in props.providers" 
                            :key="provider.provider_uid" 
                            :value="provider.name"
                        > 
                            {{ provider.name }}
                        </option>
                    </CFormSelect>
                    <CFormInput
                        v-else
                        id="provider"
                        v-model="newProvider.name"
                        required
                        placeholder="Provider Name"
                        readonly
                    />
                </div>
                <div class="mb-3">
                    <CFormInput id="providerReferences" v-model="newProvider.owner_search_code" required placeholder="Reference Code" />
                </div>                            
                <div class="mb-3">
                    <CFormSelect id="providerStatus" v-model="newProvider.approval_status" required placeholder="Status">
                        <option value="">Status</option>
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </CFormSelect>
                </div>
                <div v-if="errorMessage" class="text-danger mb-3">
                    {{ errorMessage }}
                </div>
            </CModalBody>
            <CModalFooter>
                <CButton color="warning" @click="$emit('close')" :disabled="isLoading">
                    Close
                </CButton>
                <CButton 
                    color="primary" 
                    @click="handleSaveProvider" 
                    :disabled="props.isLoading || !newProvider.name || !newProvider.owner_search_code || !newProvider.status"
                >
                    <span v-if="props.isLoading">
                        {{ props.mode === "edit" ? "Updating..." : "Saving..." }}
                    </span>
                    <span v-else>
                        {{ props.mode === "edit" ? "Update" : "Add" }}
                    </span>
                </CButton>
            </CModalFooter>
        </CForm>
    </CModal>
</template>
