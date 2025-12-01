<script setup>
import { ref, computed, onBeforeMount, reactive, watch, watchEffect } from "vue";
import { useRoute } from "vue-router";
import { useAgencyStore } from "../../stores/agencyStore";
import { useAgencyDetailsStore } from "../../stores/agencyDetailsStore";
import { useToastStore } from "../../stores/toastStore";
import AgencyMembersTable from "../../components/Table/AgencyMembersTable.vue";
import AgencyProviderTable from "../../components/Table/AgencyProviderTable.vue";
import MainLoader from "../../components/Loader/MainLoader.vue";
import AddUserPopup from "../../components/popup/AddUserPopup.vue";
import AssignProviderPopup from "../../components/popup/AssignProviderPopup.vue";

// Initialize route and stores
const route = useRoute();
const agencyStore = useAgencyStore();
const agencyDetailsStore = useAgencyDetailsStore();
const toastStore = useToastStore();
const isLoading = ref(true);
const isEditing = ref(false);
const isSubmitting = ref(false);
const showUserModal = ref(false);
const modalMode = ref("add");
const selectedUser = ref(null);
const isSavingUser = ref(false);
const showProviderModal = ref(false);
const selectedProvider = ref(null);
const isSavingProvider = ref(false);
const agencyUid = ref(null);

const id = route.params.id;

// Get agency details from the store
const agencyDetails = computed(() => agencyStore.agencyDetails);

const availableProviders = computed(() => {
    return agencyDetails.value.providers.filter(provider => provider.provider_agency_id === null);
});

watchEffect(() => {
  const agencyDetailsValue = agencyDetails.value;
  
  if (agencyDetailsValue && agencyDetailsValue.agency_uid) {
    agencyUid.value = agencyDetailsValue.agency_uid;    
  } 
});
// Created a reactive editable form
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
// Synchronize the form with the original data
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
// Save Changes
const saveChanges = async () => {
  isSubmitting.value = true

  try {
    const payload = { ...form };

    payload.approved =
      payload.approved === true || payload.approved === "true" ? 1 : 0;

    await agencyDetailsStore.updateAgencyDetails(id, payload);
    
    toastStore.showToastNotification('Success', "Agency updated successfully");
    isEditing.value = false;
  } catch (error) {
    toastStore.showToastNotification("Error saving changes:", error);
  } finally {
    isSubmitting.value = false
  }  
};
// Cancel editing and restore original values
const cancelEdit = () => {
  if (agencyDetails.value) {
    Object.assign(form, agencyDetails.value);
  }
  isEditing.value = false;
};
// Open Add User Modal
const openAddModal = () => {
  modalMode.value = "add"; 
  selectedUser.value = {}; 
  showUserModal.value = true; 
};
// Open Edit User Modal
const openEditModal = (user) => {
  modalMode.value = "edit";

  if (!selectedUser.value) selectedUser.value = {}; 
  
  const roleValue = user.user_role?.toUpperCase() === "AGENCY_ADMIN" ? "2" : "3";
  
  const statusValue = (user.user_status || "").trim().toLowerCase() === "active" ? "true" : "false";

  selectedUser.value = { 
    id: user.user_id,
    name: user.user_name, 
    email: user.user_email,
    role: roleValue, 
    status: statusValue, 
  };
  showUserModal.value = true;
};
// Save or update data agent
const handleSaveUser = async (user) => {
  try {
    isSavingUser.value = true;

    if (user.mode === "add") {
      const newUser = {
        name: user.name,
        email: user.email,
        role_id: parseInt(user.role),
        agency_id: parseInt(id), 
        deleted_at: user.status === "true" ? null : new Date().toISOString(), 
      };
      
      await agencyDetailsStore.addUserToAgency(newUser)      
      
    } else if (user.mode === "edit") {
       const updatedUser = {
        name: user.name,
        email: user.email,
        role_id: parseInt(user.role),
        agency_id: parseInt(id),
        deleted_at: user.status === "true" ? null : new Date().toISOString(),
      };
      const response = await agencyDetailsStore.updateUserToAgency(user.id, updatedUser)
      if (Array.isArray(agencyDetails.users)) {
        const index = agencyDetails.users.findIndex((u) => u.id === user.id);
        if (index !== -1) {
          agencyDetails.users[index] = response.user;
        }
      }
    }
    await agencyStore.fetchAgencyDetails(id)
    showUserModal.value = false;
  } catch (error) {
    const message = error?.response?.data?.detail || error.message || "Unknown error";
    toastStore.showToastNotification("Error", `Error saving user: ${message}`);
  } finally {
    isSavingUser.value = false; 
  }   
};
// Open Add Provider Modal
const openAddProviderModal = () => {
  modalMode.value = "add"; 
  selectedProvider.value = {}; 
  showProviderModal.value = true; 
};
// Open Edit Provider Modal
const openEditProviderModal = (provider) => { 
  console.log("Provider es: ", provider)
  const agencyUid = agencyDetails.value?.agency_uid;
  modalMode.value = "edit";

  if (!selectedProvider.value) selectedProvider.value = {}; 
  
  const statusValue = (provider.deleted_at || "").trim().toLowerCase() === "active" ? "true" : "false";

  selectedProvider.value = { 
    id: provider.provider_agency_id,
    provider_uid: provider.provider_uid,
    agency_uid: agencyUid,
    name: provider.name,
    reference: provider.reference,
    username: provider.username,
    password: provider.password,
    finance_broker_fee_approval: provider.finance_broker_fee_approval,
    deleted_at: statusValue, 
  };
  showProviderModal.value = true;
};
// Save or update data agent
const handleSaveProvider = async (provider) => {
  const agencyUid = agencyDetails.value?.agency_uid;
  console.log("provider.id: ", provider.id)
  try {
    isSavingProvider.value = true;

    if (provider.mode === "add" || !(provider.id)) {
      const newProvider = {
        provider_uid: provider.provider_uid,
        agency_uid: agencyUid,
        reference: provider.reference,
        username: provider.username,
        password: provider.password,
        finance_broker_fee_approval: provider.finance_broker_fee_approval ?? 0,
        deleted_at: provider.deleted_at, 
      };
      
      await agencyDetailsStore.addAssignProviderToAgency(newProvider)

    } else if (provider.mode === "edit") {
      
      const updatedProvider = {        
        reference: provider.reference,
        username: provider.username,
        password: provider.password,
        finance_broker_fee_approval: provider.finance_broker_fee_approval,
        deleted_at: provider.deleted_at,
      };
      
      const response = await agencyDetailsStore.updateProviderToAgency(provider.id, updatedProvider)
      
      if (Array.isArray(agencyDetails.providers)) {
        const index = agencyDetails.providers.findIndex((u) => u.provider_uid === provider.provider_uid);
        if (index !== -1) {
          agencyDetails.providers[index] = response.providers;
        }
      }
    }
    await agencyStore.fetchAgencyDetails(id)
    showProviderModal.value = false;
  } catch (error) {
    const message = error?.response?.data?.detail || error.message || "Unknown error";
    toastStore.showToastNotification("Error", `Error saving provider: ${message}`);
  } finally {
    isSavingProvider.value = false; 
  }   
};
// Handle toggle provider status
const handleToggleProviderStatus = async (provider) => { console.log("Hola mundo")
  provider.approval_status = provider.approval_status_boolean 
    ? "Approved" 
    : "Not Approved";

  try { console.log("try")
    if (provider.approval_status === "Not Approved") { 
      console.log("if provider.blacklist_id: ", provider.blacklist_id)
      if (!provider.blacklist_id) { console.log("Second if")
        const request = {
          provider_uid: provider.provider_uid,
          record_uid: agencyUid.value,
          base_table: "agencies"
        };

        const response = await agencyDetailsStore.addProviderBlacklist(request);

        if (response && response.id) {
          provider.blacklist_id = response.id;
        }
      }
      else{
        const request = {          
          deleted_at: provider.deleted_at, 
        };

        await agencyDetailsStore.updateProviderToAgency(provider.blacklist_id, request)  
      }
    }    
    else { 
      if (provider.blacklist_id) {
        await agencyDetailsStore.delete_provider_blacklist_by_provider_uid(
          provider.provider_uid, 
          agencyUid.value
        );

        provider.blacklist_id = null;        
      }
    }
  } catch (error) {    
    provider.approval_status_boolean = !provider.approval_status_boolean;
    toastStore.showToastNotification('Error', 'Failed to update status');
  }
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
                  class="edit-name-input"
                  style="background-color: rgb(0, 98, 105); color: white; width: 145%; font-weight: 500; font-size: 1.5rem; border: none;
                  border-radius: 8px;
                  padding: 6px 10px;"
                />
              </template>
            </h3>
            <div class="d-flex align-items-center gap-2">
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
            
            <CBadge :color="agencyDetails.approved ? 'success' : 'warning'" class="text-uppercase ms-4">
              {{ agencyDetails.approved ? 'Approved' : 'Pending' }}
            </CBadge>
          </CCardHeader>

          <!-- Agency Info in the Body -->
          <CCardBody>
            <CRow>
              <!-- License Info -->
              <CCol md="6" class="mb-3">
                <h5>License Info</h5>
                <p class="editable-field">
                  <strong class="field-label">License Number:</strong>
                  <template v-if="!isEditing">
                    {{ form.license_number }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.license_number" class="field-input" />
                  </template>
                </p>                
                <p class="editable-field">
                  <strong class="field-label">License State:</strong>
                  <template v-if="!isEditing">
                    {{ form.license_state }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.license_state" class="field-input" />
                  </template>
                </p>
                <p class="editable-field">
                  <strong class="field-label">Status:</strong>
                  <template v-if="!isEditing">
                    {{ form.approved ? 'Active' : 'Pending' }}
                  </template>
                  <template v-else>
                    <CFormSelect v-model="form.approved" class="field-input">
                      <option :value="true">Active</option>
                      <option :value="false">Pending</option>
                    </CFormSelect>
                  </template>                  
                </p>
              </CCol>

              <!-- Contact Info -->
              <CCol md="6" class="mb-3">
                <h5>Contact Info</h5>
                <p class="editable-field">
                  <strong class="field-label">Address:</strong>
                  <template v-if="!isEditing">
                    {{ form.address }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.address" class="field-input" />
                  </template>
                </p>
                <p class="editable-field">
                  <strong class="field-label">City:</strong>
                  <template v-if="!isEditing">
                    {{ form.city }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.city" class="field-input" />
                  </template>
                </p>
                <p class="editable-field">
                  <strong class="field-label">State:</strong>
                  <template v-if="!isEditing">
                    {{ form.state }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.state" class="field-input" />
                  </template>
                </p>
                <p class="editable-field">
                  <strong class="field-label">Zip:</strong>
                  <template v-if="!isEditing">
                    {{ form.zip }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.zip" class="field-input" />
                  </template>
                </p>
                <p class="editable-field">
                  <strong class="field-label">Phone:</strong>
                  <template v-if="!isEditing">
                    {{ form.phone }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.phone" class="field-input" />
                  </template>
                </p>
              </CCol>

              <!-- Business Info -->
              <CCol md="6" class="mb-3">
                <h5>Business Info</h5>
                <p class="editable-field">
                  <strong class="field-label">Years in Business:</strong>
                  <template v-if="!isEditing">
                    {{ form.years_in_business }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.years_in_business" class="field-input" />
                  </template>
                </p>
                <p class="editable-field">
                  <strong class="field-label">Employees:</strong>
                  <template v-if="!isEditing">
                    {{ form.employees }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.employees" class="field-input" />
                  </template>
                </p>
                <p class="editable-field">
                  <strong class="field-label">Annual Volume:</strong>
                  <template v-if="!isEditing">
                    {{ form.annual_volume }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.annual_volume" class="field-input" />
                  </template> 
                </p>
                <p class="editable-field">
                  <strong class="field-label">Annual Premiums:</strong>
                  <template v-if="!isEditing">
                    {{ form.annual_premiums }}
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.annual_premiums" class="field-input" />
                  </template> 
                </p>
              </CCol>

              <!-- E&O File and Referral -->
              <CCol md="6" class="mb-3">
                <h5>Additional Info</h5>
                <p class="editable-field">
                  <strong class="field-label">Referral Code:</strong>
                  <template v-if="!isEditing">
                    {{ form.referral_code || "N/A"}} 
                  </template>
                  <template v-else>
                    <CFormInput v-model="form.referral_code" class="field-input" />
                  </template> 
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
            <CRow class="align-items-center">
              <div class="d-flex align-items-center w-100">
                <h3 class="mb-0 me-3">Agency Members</h3> 
                <button 
                  class="btn btn-primary" 
                  type="button" 
                  @click="openAddModal" 
                  style="width: 150px;"> 
                  Add 
                </button>
              </div>
              <AgencyMembersTable 
                :users="agencyDetails.users" 
                @edit-user="openEditModal" />
              <!-- Modal Add a New Agent -->
              <AddUserPopup 
                v-model:isVisible="showUserModal" 
                :mode="modalMode"
                :userData="selectedUser"
                :isLoading="isSavingUser"
                @save="handleSaveUser"
                @close="showUserModal = false" />
            </CRow>
            <CRow class="align-items-center">
              <div class="d-flex align-items-center w-100">
                <h3 class="mb-0 me-3">Providers</h3>
                <button 
                  class="btn btn-primary" 
                  type="button" 
                  @click="openAddProviderModal" 
                  style="width: 150px;"> 
                  Add 
                </button>
              </div>
              <AgencyProviderTable 
                :providerData="agencyDetails.providers"
                @edit-provider="openEditProviderModal"
                @toggle-status="handleToggleProviderStatus"
              />
              <!-- Modal Add a New Provider -->
              <AssignProviderPopup 
                v-model:isVisible="showProviderModal" 
                :mode="modalMode"
                :providerData="selectedProvider"
                :providers="availableProviders" 
                :isLoading="isSavingProvider"
                @save="handleSaveProvider"
                @close="showProviderModal = false" />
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

.editable-field {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.field-label {
  width: 170px; 
  font-weight: bold;
}

.field-input {
  width: 150px; 
  background-color: #198754; 
  color: white; 
  border: none;
  border-radius: 6px;
  height: 32px;
  padding: 4px 8px;
}

.inline-input {
  flex: 1;
  max-width: 250px;
  display: inline-block;
  height: 32px;
  padding: 2px 8px;
}

</style>
