<script setup>
// Importing the necessary functions from Vue
import { ref } from 'vue';
import * as yup from 'yup';
import { useAuthStore } from '../../stores/authStore';

// Create reactive variables
const email = ref('');
const signinBtnText = ref('Sign In');
const disableForm = ref(false);
const errorMessage = ref('');

const authStore = useAuthStore();

// Create the validation schema
const validationSchema = yup.object({
  email: yup.string().required('Email is required').email('Invalid email format').label('Email'),
});

// Define the onSubmit function
const onSubmit = async () => {
  errorMessage.value = ''; 
  try {
    await validationSchema.validate({ email: email.value });
    // Disable the form and update button text
    disableForm.value = true;
    signinBtnText.value = 'Sending..';
    
    // Call the store action
    await authStore.sendMagicLink(email.value.toLowerCase());
    
    // Re-enable the form and reset button text
    disableForm.value = false;
    signinBtnText.value = 'Sign In';
  } catch (error) {
    errorMessage.value = error.errors[0]; 
    disableForm.value = false;
    signinBtnText.value = 'Sign In';
  }
};

// Return the necessary variables and methods
</script>

<template>
  <div class="wrapper mt-5 d-flex flex-row align-items-center">
    <CContainer>
      <CRow class="justify-content-center">
        <CCol :md="8">
          <CCardGroup>
            <CCard class="p-4">
              <CCardBody>
                <CForm @submit.prevent="onSubmit">
                  <h1>Login</h1>
                  <p class="text-body-secondary">Sign In to Admin Dashboard</p>
                  <CInputGroup class="mb-3">
                    <CFormInput
                      v-model="email"
                      placeholder="Email"
                      autocomplete="email"
                    />
                  </CInputGroup>
                  <CFormText class="text-danger" v-if="errorMessage">
                    {{ errorMessage }}
                  </CFormText>
                  <CRow>
                    <CCol xs="12" class="text-center">
                      <CButton
                        color="primary"
                        class="px-4"
                        :disabled="disableForm"
                        @click="onSubmit"
                        type="submit"
                      >
                        {{ signinBtnText }}
                      </CButton>
                    </CCol>
                  </CRow>
                </CForm>
              </CCardBody>
            </CCard>
            <!-- Optionally add a sign-up card here -->
          </CCardGroup>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>
