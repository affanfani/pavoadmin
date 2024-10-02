<script setup>
import { ref, computed } from 'vue';
import { useToastStore } from '@/stores/toastStore';

const toastStore = useToastStore();

// Compute toasts directly from the store
const toasts = computed(() => toastStore.getToastNotifications.map(notification => ({
  title: notification.header,
  content: notification.body,
  timestamp: notification.timestamp
})));

// Function to remove a toast
const removeToast = (index) => {
  toastStore.removeNotification(index);
};
</script>

<template>
  <CToaster class="p-3" placement="top-end">
    <CToast v-for="(toast, index) in toasts" :key="index" :visible="true" @close="removeToast(index)">
      <CToastHeader class="text-white bg-primary" closeButton>
        <span class="me-auto fw-bold" >{{ toast.title }}</span>
        <small>Just now</small>
      </CToastHeader>
      <CToastBody>
        {{ toast.content }}
      </CToastBody>
    </CToast>
  </CToaster>
</template>