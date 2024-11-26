<script setup>
import { ref, watch, computed, onBeforeMount } from "vue";
import { useRoute } from "vue-router";
import { useAgencyDetailsStore } from "../../stores/agencyDetailsStore";
import { useToastStore } from "../../stores/toastStore";
import AgencyMembersTable from "../../components/Table/AgencyMembersTable.vue";
import AgencyProviderTable from "../../components/Table/AgencyProviderTable.vue";
import MainLoader from "../../components/Loader/MainLoader.vue";
// Initialize route and stores
const route = useRoute();
const agencyDetailsStore = useAgencyDetailsStore();
const toastStore = useToastStore();
const isLoading = ref(true);

const id = route.params.id;
onBeforeMount(async () => {
  try {
    await agencyDetailsStore.fetchAgencyDetails(id);
  } catch (error) {
    toastStore.showToastNotification("Error fetching agencies:", error);
  } finally {
    isLoading.value = false;
  }
});

// Get agency details from the store
const agencyDetails = computed(() => agencyDetailsStore.agencyDetails);
</script>

<template>
  <CContainer class="my-4">



    <!-- Show Loading or No Data Message -->
    <CRow v-if="isLoading">
      <CCol xs="12">
        <p>
          <MainLoader />
        </p>
        <p>
          <MainLoader />
        </p>
      </CCol>
    </CRow>

    <CRow v-else-if="
      agencyDetails && agencyDetails.users && agencyDetails.users.length
    ">
      <h1 class="text-center mb-4">Agency Overview</h1>
    <CRow v-else-if="
      agencyDetails && agencyDetails.users && agencyDetails.users.length
    ">
      <h1 class="text-center mb-4">Agency Overview</h1>
      <CCol xs="12">
        <CCard class="mb-4">
          <!-- Header with User Info -->
          <CCardHeader class="d-flex justify-content-between align-items-center"
            style="background-color: #006269; color: #fff">
            <h3 class="my-4 ">{{ agencyDetails.name }}</h3>
            <CBadge :color="agencyDetails.approved ? 'success' : 'warning'" class="text-uppercase">
          <CCardHeader class="d-flex justify-content-between align-items-center"
            style="background-color: #006269; color: #fff">
            <h3 class="my-4 ">{{ agencyDetails.name }}</h3>
            <CBadge :color="agencyDetails.approved ? 'success' : 'warning'" class="text-uppercase">
              {{ agencyDetails.approved ? 'Approved' : 'Pending' }}
            </CBadge>
          </CCardHeader>

          <!-- Agency Info in the Body -->
          <CCardBody>
            <CRow>


              <!-- License Info -->
              <CCol md="6" class="mb-3">
                <h5>License Info</h5>
                <p>
                  <strong>License Number:</strong>
                  {{ agencyDetails.license_number }}
                </p>
                <p>
                  <strong>License State:</strong>
                  {{ agencyDetails.license_state }}
                </p>
              </CCol>

              <!-- Contact Info -->
              <CCol md="6" class="mb-3">
                <h5>Contact Info</h5>
                <p><strong>Address:</strong> {{ agencyDetails.address }}</p>
                <p><strong>City:</strong> {{ agencyDetails.city }}</p>
                <p><strong>State:</strong> {{ agencyDetails.state }}</p>
                <p><strong>Phone:</strong> {{ agencyDetails.phone }}</p>
              </CCol>

              <!-- Business Info -->
              <CCol md="6" class="mb-3">
                <h5>Business Info</h5>
                <p>
                  <strong>Years in Business:</strong>
                  {{ agencyDetails.years_in_business }}
                </p>
                <p><strong>Employees:</strong> {{ agencyDetails.employees }}</p>
                <p>
                  <strong>Annual Volume:</strong>
                  {{ agencyDetails.annual_volume }}
                </p>
                <p>
                  <strong>Annual Premiums:</strong>
                  {{ agencyDetails.annual_premiums }}
                </p>
              </CCol>

              <!-- E&O File and Referral -->
              <CCol md="6" class="mb-3">
                <h5>Additional Info</h5>
                <p>
                  <strong>Referral Code:</strong>
                  {{ agencyDetails.referral_code || "N/A" }}
                </p>
                <p>
                  <strong>E&O File:</strong>
                  <a :href="agencyDetails.eo_file" target="_blank" v-if="agencyDetails.eo_file" download> Download</a>
                  <span v-else> No E&O file</span>
                </p>
                <p>
                  <strong>Signup Form:</strong>
                  <a :href="agencyDetails.sign_up_form" target="_blank" v-if="agencyDetails.sign_up_form" download>
                    Download</a>
                  <span v-else> No Signup Form</span>
                </p>
                <p>
                  <strong>Broker Guarantee Form:</strong>
                  <a :href="agencyDetails.broker_guarantee_form" target="_blank"
                    v-if="agencyDetails.broker_guarantee_form" download> Download</a>
                  <span v-else> No Guarantee Form</span>
                </p>
                <p>
                  <strong>Broker Guarantee Form Capital:</strong>
                  <a :href="agencyDetails.broker_guarantee_form_capital" target="_blank"
                    v-if="agencyDetails.broker_guarantee_form_capital" download> Download</a>
                  <span v-else> No Guarantee Form Capital</span>
                </p>
              </CCol>
            </CRow>
            <CRow>
              <h3>Agency Members</h3>
              <AgencyMembersTable :users="agencyDetails.users" />
            </CRow>
            <CRow>
              <h3>Providers</h3>
              <AgencyProviderTable :providerData="agencyDetails.providers" />
            </CRow>
          </CCardBody>

          <CCardFooter class="text-muted">
            <p>
              <strong>Created At:</strong>
              {{ new Date(agencyDetails.created_at).toLocaleDateString('en-US', {
                year: 'numeric', month: '2-digit',
                day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false
              }).replace(',', '') }}
              {{ new Date(agencyDetails.created_at).toLocaleDateString('en-US', {
                year: 'numeric', month: '2-digit',
                day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false
              }).replace(',', '') }}
            </p>
            <p>
              <strong>Updated At:</strong>
              {{
                agencyDetails.updated_at
                  ? new Date(agencyDetails.updated_at).toLocaleDateString('en-US', {
                    year: 'numeric', month: '2-digit', day:
                      '2-digit', hour: '2-digit', minute: '2-digit', hour12: false
                  }).replace(',', '')
                  ? new Date(agencyDetails.updated_at).toLocaleDateString('en-US', {
                    year: 'numeric', month: '2-digit', day:
                      '2-digit', hour: '2-digit', minute: '2-digit', hour12: false
                  }).replace(',', '')
                  : "N/A"
              }}
            </p>
          </CCardFooter>
        </CCard>
      </CCol>
    </CRow>

    <!-- No Data Available -->
    <CRow v-else>
      <CCol xs="12">
        <p>No agency details available.</p>
      </CCol>
    </CRow>
  </CContainer>
</template>

<style scoped>
.header-color {
  color: #006269
    /* This should match the header color */
  color: #006269
    /* This should match the header color */
}
</style>
