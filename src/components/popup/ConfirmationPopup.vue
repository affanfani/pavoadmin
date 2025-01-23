<script setup>

const props = defineProps({
  isVisible: Boolean, 
  title: String,
  message: String
});

const emit = defineEmits(['confirm']);

function confirmAction(isConfirmed) {
  emit('confirm', isConfirmed);
}
</script>
<template>
  <CModal 
    alignment="center"
    scrollable
    :visible="isVisible"
    @close="() => confirmAction(false)"
    aria-labelledby="VerticallyCenteredExample2"
  >
    <CModalHeader>
      <CModalTitle>  {{ title }}</CModalTitle>
    </CModalHeader>
    <CModalBody>
      {{ message }}
    </CModalBody>
    <CModalFooter>
      <CButton color="warning" @click="confirmAction(false)">
        Close
      </CButton>
      <CButton color="primary" @click="confirmAction(true)">Continue</CButton>
    </CModalFooter>
  </CModal>
</template>