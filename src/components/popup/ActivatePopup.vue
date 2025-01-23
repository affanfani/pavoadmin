<script setup>
import { ref } from "vue";
import GenericLoader from "../Loader/GenericLoader.vue";

const props = defineProps({
    isVisible: { type: Boolean, default: false },
    title: { type: String, default: "Enter the Account Number" },
});

const emit = defineEmits(["close", "activate"]);

const isLoading = ref(false);
const accountNumber = ref("");
const errorMessage = ref("");

const handleActivation = async () => {
    errorMessage.value = "";

    if (!accountNumber.value) {
        errorMessage.value = "Account number is required";
        return;
    }

    try {
        isLoading.value = true;
        // Emit the activation event with the account number
        emit("activate", accountNumber.value);
    } catch (error) {
        errorMessage.value = "Failed to activate. Please try again.";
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
                <GenericLoader loadingText="Updating..." />
            </CModalBody>
            <CModalBody v-else>
                <CInputGroup>
                    <CFormInput placeholder="Account Number" v-model="accountNumber" />
                </CInputGroup>
                <CFormText class="text-danger" v-if="errorMessage">
                    {{ errorMessage }}
                </CFormText>
            </CModalBody>
            <CModalFooter>
                <CButton color="warning" @click="$emit('close')" :disabled="isLoading">
                    Close
                </CButton>
                <CButton color="primary" @click="handleActivation" :disabled="isLoading">
                    Activate
                </CButton>
            </CModalFooter>
        </CForm>
    </CModal>
</template>
