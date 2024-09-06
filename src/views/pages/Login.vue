<script setup>
// Importing the necessary functions from Vue
import { ref } from "vue";
// import { useAuthStore } from '../../stores/aurthStore';
import { useAuthStore } from "../../stores/authStore";

const authStore = useAuthStore();
// Define reactive variables
const signinBtnText = ref("Sign In");
const disableForm = ref(false);

// Create a ref for form input values
const email = ref("");

// Define the onSubmit function
const onSubmit = async () => {
  // Disable the form and update button text
  disableForm.value = true;
  signinBtnText.value = "Sending..";
  await authStore.sendMagicLink(email.value.toLowerCase());
  disableForm.value = false;
  signinBtnText.value = "Sign In";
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
                <CForm>
                  <h1>Login</h1>
                  <p class="text-body-secondary">Sign In to Admin Dashboard</p>
                  <CInputGroup class="mb-3">
                    <CFormInput
                      v-model="email"
                      placeholder="Email"
                      autocomplete="email"
                    />
                  </CInputGroup>
                  <CRow>
                    <CCol :xs="6">
                      <CButton
                        color="primary"
                        class="px-4"
                        :disabled="disableForm"
                        @click="onSubmit"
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
