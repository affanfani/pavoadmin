<<<<<<< HEAD
<<<<<<< HEAD
<script setup>
import { defineProps, defineEmits, watch, ref } from 'vue';

const props = defineProps({
  modelValue: Boolean,
  itemId: String,
  name: String
});
const emit = defineEmits(['update:modelValue', 'change']);

const isChecked = ref(props.modelValue);

watch(() => props.modelValue, (newVal) => {
  isChecked.value = newVal;
});

const toggle = () => {
  isChecked.value = !isChecked.value;
  emit('update:modelValue', isChecked.value);
  emit('change', {
    approved: isChecked.value ? 1 : 0,
    itemId: props.itemId,
    name: props.name
  });
};
</script>

<template>
  <div class="d-flex align-items-center gap-2">
    <CFormSwitch :checked="isChecked" @change="toggle" />
    <span>{{ isChecked ? 'Yes' : 'No' }}</span>
  </div>
</template>

=======
<template>
  <CFormSwitch
    v-model="modelValueInternal"
    :label="modelValueInternal ? 'Yes' : 'No'"
    color="success"
    @change="emitChange"
  />
</template>

=======
>>>>>>> f20c70f (feat:Integrate endpoint carriers api portal-api)
<script setup>
import { defineProps, defineEmits, watch, ref } from 'vue';

const props = defineProps({
  modelValue: Boolean,
  itemId: String,
  name: String
});
const emit = defineEmits(['update:modelValue', 'change']);

const isChecked = ref(props.modelValue);

watch(() => props.modelValue, (newVal) => {
  isChecked.value = newVal;
});

const toggle = () => {
  isChecked.value = !isChecked.value;
  emit('update:modelValue', isChecked.value);
  emit('change', {
    approved: isChecked.value ? 1 : 0,
    itemId: props.itemId,
    name: props.name
  });
};
</script>
<<<<<<< HEAD
>>>>>>> d0bf1e1 (feat: Add Approved column to Carrier and Wholesalers tables)
=======

<template>
  <div class="d-flex align-items-center gap-2">
    <CFormSwitch :checked="isChecked" @change="toggle" />
    <span>{{ isChecked ? 'Yes' : 'No' }}</span>
  </div>
</template>

>>>>>>> f20c70f (feat:Integrate endpoint carriers api portal-api)
