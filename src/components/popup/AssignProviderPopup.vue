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
    provider_uid: "",
    reference: "",
    username: "",
    password: "",
    finance_broker_fee_approval: 0,
    deleted_at: "true", 
});
// Pre-fill data when editing
watch(
  () => [props.isVisible, props.mode, props.providerData],
  ([visible, mode, providerData]) => {
    if (!visible) return;

    if (mode === "edit" && providerData && Object.keys(providerData).length) {
      Object.assign(newProvider, {
        ...providerData,
        finance_broker_fee_approval: providerData.finance_broker_fee_approval ?? 0,
        deleted_at: providerData.deleted_at ?? "true",
      });
    } else if (mode === "add") {
      Object.assign(newProvider, {
        provider_uid: "",
        reference: "",
        username: "",
        password: "",
        finance_broker_fee_approval: 0,
        deleted_at: "true",
      });
    }
  },
  { immediate: true }
);
// Handle Save
const handleSaveProvider= async () => {
    errorMessage.value = "";

    if (!newProvider.provider_uid || !newProvider.reference || !newProvider.deleted_at) {
        errorMessage.value = "All fields are required.";
        return;
    }
    
    try {
        props.isLoading = true;

        const normalizedProvider = {
            ...newProvider,
            deleted_at: newProvider.deleted_at === "false" || newProvider.deleted_at === false 
                ? new Date().toISOString()
                : null,
            mode: props.mode,
        };

        emit("save", normalizedProvider);

        if (props.mode === "add") {
            Object.assign(newProvider, {
                provider_uid: "",
                reference: "",
                username: "",
                password: "",
                finance_broker_fee_approval: 0,
                deleted_at: "true",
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
                        v-model="newProvider.provider_uid" 
                        required 
                        placeholder="Select Provider"
                    >
                        <option value="">Select a Provider</option>
                        <option 
                            v-for="provider in props.providers" 
                            :key="provider.provider_uid" 
                            :value="provider.provider_uid"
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
                    <CFormInput id="providerReferences" v-model="newProvider.reference" required placeholder="Reference Code" />
                </div>
                <div class="mb-3">
                    <CFormInput id="providerUsername" v-model="newProvider.username" placeholder="Username" />
                </div> 
                <div class="mb-3">
                    <CFormInput id="providerPassword" v-model="newProvider.password" placeholder="Password" />
                </div>                          
                <div class="mb-3">
                    <CFormSelect id="providerStatus" v-model="newProvider.deleted_at" required placeholder="Status">
                        <option value="">Status</option>
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </CFormSelect>
                </div>
                <div class="mb-3">
                    <CFormCheck id="providerBroker" v-model="newProvider.finance_broker_fee_approval" required label="Finance Broker Fee Approval" />    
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
                    :disabled="props.isLoading || !newProvider.provider_uid || !newProvider.reference || !newProvider.deleted_at"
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
