<script setup>
import { useRoute } from "vue-router";
import { ref, onBeforeMount, computed } from "vue";
import { useApplicationStore } from "../../stores/applicationStore";
import { useToastStore } from "../../stores/toastStore";
import Policies from "../../components/Applications/Policies.vue";
import Quotes from "../../components/Applications/Quote.vue";

const applicationStore = useApplicationStore();
const route = useRoute();
const id = route.params.id;
const isLoading = ref(true);

onBeforeMount(async () => {
  try {
    await applicationStore.fetchApplicationDetails(id);
  } catch (error) {
    const toastStore = useToastStore();
    toastStore.showToastNotification(
      "Error fetching application details:",
      error
    );
  } finally {
    isLoading.value = false;
  }
});

const applicationDetails = computed(() => applicationStore.applicationDetails);
</script>

<!-- ApplicationDetails.vue -->
<template>
  <CContainer v-if="applicationDetails">
    <CRow>
      <CCol>
        <h1>Application Details</h1>
        <CCard class="mb-4">
          <CCardBody>
            <CRow>
              <CCol sm="3">
                <h6 class="mb-0">Application_uid:</h6>
              </CCol>
              <CCol sm="9">
                <p class="text-muted mb-0">
                  {{ applicationDetails.applicationUid }}
                </p>
              </CCol>
            </CRow>
            <hr />
            <CRow>
              <CCol sm="3">
                <h6 class="mb-0">Agency Name:</h6>
              </CCol>
              <CCol sm="9">
                <p class="text-muted mb-0">
                  {{ applicationDetails.agencyName }}
                </p>
              </CCol>
            </CRow>
            <hr />
            <CRow>
              <CCol sm="3">
                <h6 class="mb-0">Application Type:</h6>
              </CCol>
              <CCol sm="9">
                <p class="text-muted mb-0">
                  {{ applicationDetails.applicationType }}
                </p>
              </CCol>
            </CRow>
            <hr />
            <CRow>
              <CCol sm="3">
                <h6 class="mb-0">Created At:</h6>
              </CCol>
              <CCol sm="9">
                <p class="text-muted mb-0">
                  {{
                    new Date(applicationDetails.createdAt).toLocaleDateString(
                      "en-US",
                      { year: "numeric", month: "long", day: "numeric" }
                    )
                  }}
                </p>
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>

        <h2>Insured Information</h2>
        <CCard class="mb-4">
          <CCardBody>
            <CRow>
              <CCol sm="3">
                <h6 class="mb-0">Contact Name:</h6>
              </CCol>
              <CCol sm="9">
                <p class="text-muted mb-0">
                  {{ applicationDetails.insured.contactName }}
                </p>
              </CCol>
            </CRow>
            <hr />
            <CRow>
              <CCol sm="3">
                <h6 class="mb-0">Business Address:</h6>
              </CCol>
              <CCol sm="9">
                <p class="text-muted mb-0">
                  {{ applicationDetails.insured.businessAddress.address1
                  }}<br />
                  <template
                    v-if="applicationDetails.insured.businessAddress.address2"
                  >
                    {{ applicationDetails.insured.businessAddress.address2
                    }}<br />
                  </template>
                  {{ applicationDetails.insured.businessAddress.city }},
                  {{ applicationDetails.insured.businessAddress.state }}
                  {{ applicationDetails.insured.businessAddress.zip }}<br />
                  {{ applicationDetails.insured.businessAddress.country }}
                </p>
              </CCol>
            </CRow>
            <hr />
            <CRow>
              <CCol sm="3">
                <h6 class="mb-0">Contact Phone:</h6>
              </CCol>
              <CCol sm="9">
                <p class="text-muted mb-0">
                  {{ applicationDetails.insured.contactPhone }}
                </p>
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>

        <h2>Policies</h2>
        <Policies :policies="applicationDetails.policies" />

        <h2>Quotes</h2>
        <Quotes :quotes="applicationDetails.quotes" />
      </CCol>
    </CRow>
  </CContainer>
</template>
