<script setup>
import { ref, watchEffect } from "vue";
import GenericLoader from "../Loader/GenericLoader.vue";

// Define the application statuses and their respective labels
const statuses = [
    { value: "created", label: "Select Quote" },
    { value: "quoteAccepted", label: "Waiting for Insured" },
    { value: "pendingApproval", label: "Pending Approval" },
    { value: "activated", label: "Active" },
    { value: "latePayment", label: "Late Payment" },
    { value: "intentToCancel", label: "Intent to Cancel" },
    { value: "canceled", label: "Canceled for NonPayment" },
    { value: "voided", label: "Voided" },
    { value: "completed", label: "Completed" },
    { value: "flat_cancelled", label: "Flat Cancelled" },
];

const props = defineProps({
    isVisible: { type: Boolean, default: false },
    title: { type: String, default: "Update Status" },
    currentStatus: { type: String, required: true },
});

const emit = defineEmits(["close", "update"]);

const isLoading = ref(false);
const errorMessage = ref("");
const selectedStatus = ref(props.currentStatus);

// Define order of statuses for comparison
const statusOrder = statuses.map((s) => s.value);

// Helper to check if an option is disabled
const isOptionDisabled = (status) => {
    const currentIndex = statusOrder.indexOf(props.currentStatus);
    const optionIndex = statusOrder.indexOf(status);

    if (currentIndex >= statusOrder.indexOf("activated")) {
        return optionIndex < statusOrder.indexOf("activated");
    } else {
        return status === "activated";
    }
};

// Watch for changes in the current status
watchEffect(() => {
    selectedStatus.value = props.currentStatus;
});

const handleUpdate = async () => {
    errorMessage.value = "";

    try {
        isLoading.value = true;
        emit("update", selectedStatus.value);
    } catch (error) {
        errorMessage.value = "Failed to update the status. Please try again.";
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
                <!-- Generate radio buttons for each status -->
                <CFormCheck v-for="status in statuses" :key="status.value" type="radio" :id="status.value"
                    :label="status.label" v-model="selectedStatus" :value="status.value"
                    :disabled="isOptionDisabled(status.value)" />
                <CFormText class="text-danger" v-if="errorMessage">
                    {{ errorMessage }}
                </CFormText>
            </CModalBody>
            <CModalFooter>
                <CButton color="warning" @click="$emit('close')" :disabled="isLoading">
                    Close
                </CButton>
                <CButton color="primary" @click="handleUpdate"
                    :disabled="isLoading || selectedStatus === props.currentStatus">
                    Update
                </CButton>
            </CModalFooter>
        </CForm>
    </CModal>
</template>
