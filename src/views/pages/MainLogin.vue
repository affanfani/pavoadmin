<script setup>
import { useAuthStore } from "../../stores/authStore";
import Login from "./Login.vue";
import MagicLinkSent from "./MagicLinkSent.vue";
import pavo_logo from "../../assets/images/pavo_logo.png";
import { computed } from "vue";

const authStore = useAuthStore();

// check when magic link is sent
const magicLinkSent = computed(() => authStore.getMagicLinkSent);
</script>

<template>
  <div class="container">
    <div class="row mt-5">
      <div class="col text-center">
        <img :src="pavo_logo" width="200" alt="" />
      </div>
    </div>

    <div class="row">
      <div class="col">
        <Login v-if="!magicLinkSent" />
        <MagicLinkSent v-if="magicLinkSent" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.loginView {
  max-width: 460px;
  margin: auto;
  min-height: 500px;
}
</style>
