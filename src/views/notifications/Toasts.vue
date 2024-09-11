<script setup>
import { ref, watch } from 'vue';
import { CToaster, CToast, CToastHeader, CToastBody } from '@coreui/vue';
import { useToastStore } from '@/stores/toastStore';

// State for toasts
const toasts = ref([]);
const toastStore = useToastStore();

// Function to remove a toast
const removeToast = (index) => {
  toasts.value.splice(index, 1);
};

// Watch the toast notifications from the store
watch(
  () => toastStore.toastNotifications,
  (newNotifications) => {
    // Update local toasts array with new notifications
    newNotifications.forEach(notification => {
      toasts.value.push({
        title: notification.header,
        content: notification.body,
      });
    });
  },
  { deep: true }
);
</script>

<template>
  <CToaster class="p-3" placement="top-end">
    <CToast v-for="(toast, index) in toasts" :key="index" :visible="true" @close="removeToast(index)">
      <CToastHeader  closeButton>
        <span class="me-auto fw-bold" >{{ toast.title }}</span>
        <small>Just now</small>
      </CToastHeader>
      <CToastBody>
        {{ toast.content }}
      </CToastBody>
    </CToast>
  </CToaster>
</template>