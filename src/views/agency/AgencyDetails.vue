<script setup>
import { ref, computed, onBeforeMount, reactive, watch } from "vue";
import { useRoute } from "vue-router";
import { useAgencyStore } from "../../stores/agencyStore";
import { useAgencyDetailsStore } from "../../stores/agencyDetailsStore";
import { useToastStore } from "../../stores/toastStore";
import AgencyMembersTable from "../../components/Table/AgencyMembersTable.vue";
import AgencyProviderTable from "../../components/Table/AgencyProviderTable.vue";
import MainLoader from "../../components/Loader/MainLoader.vue";

// Initialize route and stores
const route = useRoute();
const agencyStore = useAgencyStore();
const agencyDetailsStore = useAgencyDetailsStore();
const toastStore = useToastStore();
const isLoading = ref(true);
const isEditing = ref(false);
const isSubmitting = ref(false);

const id = route.params.id;

// Get agency details from the store
const agencyDetails = computed(() => agencyStore.agencyDetails);

// Creamos un formulario reactivo editable
const form = reactive({
  name: "",
  license_number: "",
  license_state: "",
  approved: false,
  address: "",
  city: "",
  state: "",
  phone: "",
  years_in_business: "",
  employees: "",
  annual_volume: "",
  annual_premiums: "",
  referral_code: "",
  eo_file: "",
  sign_up_form: "",
  broker_guarantee_form: "",
  broker_guarantee_form_capital: "",
});
// Sincronizamos el formulario con los datos originales
watch(
  agencyDetails,
  (newVal) => {
    if (newVal) Object.assign(form, newVal);
  },
  { immediate: true }
);

onBeforeMount(async () => {
  try {
    await agencyStore.fetchAgencyDetails(id);
  } catch (error) {
    toastStore.showToastNotification("Error fetching agency details:", error);
  } finally {
    isLoading.value = false;
  }
});

// Method to handle the approval switch change
const handleApprovalChange = async (agencyId, isApproved) => {
  try {
    await agencyStore.updateAgencyApproval(agencyId, isApproved);
  } catch (error) {
    toastStore.showToastNotification("Error while updating agency approval:", error);
  }
};

// Entra en modo edición
const editAgency = () => {
  isEditing.value = true;
};

// Guarda los cambios
const saveChanges = async () => {
  isSubmitting.value = true

  try {
    const response = await agencyDetailsStore.updateAgencyDetails(id, form);
    
    toastStore.showToastNotification('Success', "Agency updated successfully");
    isEditing.value = false;
  } catch (error) {
    toastStore.showToastNotification("Error saving changes:", error);
  } finally {
    isSubmitting.value = false
  }  
};

// Cancela la edición y restaura los valores originales
const cancelEdit = () => {
  if (agencyDetails.value) {
    Object.assign(form, agencyDetails.value);
  }
  isEditing.value = false;
};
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
      <CCol xs="12">
        <CCard class="mb-4">
          <!-- Header with User Info -->
          <CCardHeader class="d-flex justify-content-between align-items-center"
            style="background-color: #006269; color: #fff">
            <h3 class="my-4 ">
              <template v-if="!isEditing">
                {{ form.name }}
              </template>
              <template v-else>
                <CFormInput 
                  v-model="form.name"
                  style="background-color: rgb(0, 98, 105); color: white; width: 145%; font-weight: 500; font-size: 1.5rem;"
                />
              </template>
              <!--{{ agencyDetails.name }}-->
            </h3>
            <div>
              <button 
                v-if="!isEditing"
                class="btn btn-warning" 
                 @click="isEditing = true"
              >
                Edit Agency
              </button>
              <button
                v-if="isEditing"
                class="btn btn-success me-2"
                @click="saveChanges"
                :disabled="isSubmitting"
              >{{isSubmitting ? 'Saving...' : 'Save'}}
              </button>
              <button
                v-if="isEditing"
                class="btn btn-danger"
                @click="cancelEdit"
              >
                Cancel
              </button>
            </div>
            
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
                  <template v-if="!isEditing">
                    {{ form.license_number }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.license_number" />
                  </template>
                </p>
                <!--<p>
                  <strong>License Number:</strong>
                  {{ agencyDetails.license_number }}
                </p>-->
                <p>
                  <strong>License State:</strong>
                  <template v-if="!isEditing">
                    {{ form.license_state }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.license_state" />
                  </template>
                  <!--{{ agencyDetails.license_state }}-->
                </p>
                <p>
                  <strong>Status:</strong>
                  <template v-if="!isEditing">
                    {{ form.approved ? 'Active' : 'Pending' }}
                  </template>
                  <template v-else>
                    <CFormSelect v-model="form.approved">
                      <option :value="true">Active</option>
                      <option :value="false">Pending</option>
                    </CFormSelect>
                  </template>
                  <!--<CDropdown class="mx-2">
                    <CDropdownToggle class="text-secondary underline">
                      {{ agencyDetails.approved ? "Active" : "Pending" }}
                    </CDropdownToggle>
                    <CDropdownMenu style="cursor: pointer;">
                      <CDropdownItem @click="handleApprovalChange(agencyDetails.id, true)">
                        Active
                      </CDropdownItem>
                      <CDropdownItem @click="handleApprovalChange(agencyDetails.id, false)">
                        Pending
                      </CDropdownItem>
                    </CDropdownMenu>
                  </CDropdown>-->
                </p>
              </CCol>

              <!-- Contact Info -->
              <CCol md="6" class="mb-3">
                <h5>Contact Info</h5>
                <p>
                  <strong>Address:</strong>
                  <template v-if="!isEditing">
                    {{ form.address }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.address" />
                  </template>
                  <!--{{ agencyDetails.address }}-->
                </p>

                <p>
                  <strong>City:</strong>
                  <template v-if="!isEditing">
                    {{ form.city }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.city" />
                  </template>
                  <!--{{ agencyDetails.city }}-->
                </p>
                <p>
                  <strong>State:</strong>
                  <template v-if="!isEditing">
                    {{ form.state }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.state" />
                  </template>
                  <!--{{ agencyDetails.state }}-->
                </p>
                <p>
                  <strong>Phone:</strong>
                  <template v-if="!isEditing">
                    {{ form.phone }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.phone" />
                  </template>
                  <!--{{ agencyDetails.phone }}-->
                </p>
              </CCol>

              <!-- Business Info -->
              <CCol md="6" class="mb-3">
                <h5>Business Info</h5>
                <p>
                  <strong>Years in Business:</strong>
                  <template v-if="!isEditing">
                    {{ form.years_in_business }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.years_in_business" />
                  </template>
                  <!--{{ agencyDetails.years_in_business }}-->
                </p>
                <p>
                  <strong>Employees:</strong>
                  <template v-if="!isEditing">
                    {{ form.employees }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.employees" />
                  </template> 
                  <!--{{ agencyDetails.employees }}-->
                </p>
                <p>
                  <strong>Annual Volume:</strong>
                  <template v-if="!isEditing">
                    {{ form.annual_volume }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.annual_volume" />
                  </template> 
                  <!--{{ agencyDetails.annual_volume }}-->
                </p>
                <p>
                  <strong>Annual Premiums:</strong>
                  <template v-if="!isEditing">
                    {{ form.annual_premiums }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.annual_premiums" />
                  </template> 
                  <!--{{ agencyDetails.annual_premiums }}-->
                </p>
              </CCol>

              <!-- E&O File and Referral -->
              <CCol md="6" class="mb-3">
                <h5>Additional Info</h5>
                <p>
                  <strong>Referral Code:</strong>
                  <template v-if="!isEditing">
                    {{ form.referral_code || "N/A"}} 
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.referral_code" />
                  </template> 
                  <!--{{ agencyDetails.referral_code || "N/A" }}-->
                </p>
                <p>
                  <strong>E&O File:</strong>
                    <a :href="form.eo_file" target="_blank" v-if="form.eo_file" download> Download</a>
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
            </p>
            <p>
              <strong>Updated At:</strong>
              {{
              agencyDetails.updated_at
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
}
.underline{
  text-decoration: underline;
}
</style>
