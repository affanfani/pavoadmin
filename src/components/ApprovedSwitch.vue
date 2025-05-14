<template>
  <CFormSwitch
    v-model="modelValueInternal"
    :label="modelValueInternal ? 'Yes' : 'No'"
    color="success"
    @change="emitChange"
  />
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  modelValue: Boolean,
  itemId: [String, Number],
  name: String,
});

const emit = defineEmits(['update:modelValue', 'change']);

const modelValueInternal = ref(props.modelValue);

watch(() => props.modelValue, (val) => {
  modelValueInternal.value = val;
});

const emitChange = () => {
  emit('update:modelValue', modelValueInternal.value);
  emit('change', { id: props.itemId, value: modelValueInternal.value, name: props.name });
};
</script>
