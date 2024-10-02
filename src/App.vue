<script setup>
import { onBeforeMount } from 'vue'
import { useColorModes } from '@coreui/vue-pro'

import { computed } from "vue";
import { useAuthStore } from "@/stores/authStore";
import MainLoader from "@/components/Loader/MainLoader.vue";
import ToastNotifications from "@/components/ToastNotifications.vue";

import { useThemeStore } from '@/stores/theme.js'

const { isColorModeSet, setColorMode } = useColorModes(
  'coreui-pro-vue-admin-template-theme-modern',
)
const currentTheme = useThemeStore()

onBeforeMount(() => {
  const urlParams = new URLSearchParams(window.location.href.split('?')[1])
  let theme = urlParams.get('theme')

  if (theme !== null && theme.match(/^[A-Za-z0-9\s]+/)) {
    theme = theme.match(/^[A-Za-z0-9\s]+/)[0]
  }

  if (theme) {
    setColorMode(theme)
    return
  }

  if (isColorModeSet()) {
    return
  }

  setColorMode(currentTheme.theme)
})

// Loading Stores
const authStore = useAuthStore();

// Check if user is loggedIn
const authIsLoading = computed(() => authStore.getAuthIsLoading);
</script>

<template>
  <MainLoader v-if="authIsLoading" />
  <ToastNotifications />
  <router-view />
</template>

<style lang="scss">
// Import Main styles for this application
@import 'styles/style';
// We use those styles to show code examples, you should remove them in your application.
@import 'styles/examples';
</style>
