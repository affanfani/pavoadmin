<template>
    <div class="container my-2 border">
      <CTable responsive striped hover>
        <CTableHead>
          <CTableRow>
            <CTableHeaderCell class="text-center" scope="col">#</CTableHeaderCell>
            <CTableHeaderCell class="text-center" scope="col">User Name</CTableHeaderCell>
            <CTableHeaderCell class="text-center" scope="col">User Email</CTableHeaderCell>
            <CTableHeaderCell class="text-center" scope="col">User Role</CTableHeaderCell>
            <CTableHeaderCell class="text-center" scope="col"></CTableHeaderCell>
          </CTableRow>
        </CTableHead>
        <CTableBody>
          <CTableRow v-for="(user, index) in users" :key="user.user_id">
            <CTableHeaderCell class="text-center" scope="row">{{ index + 1 }}</CTableHeaderCell>
            <CTableDataCell class="text-center">{{ user.user_name }}</CTableDataCell>
            <CTableDataCell class="text-center">{{ user.user_email }}</CTableDataCell>
            <CTableDataCell class="text-center">{{ user.user_role }}</CTableDataCell>
            <CTableDataCell class="text-center">              
              <a href="#" 
                class="text-primary text-decoration-underline" 
                @click.prevent="$emit('edit-user', user)">
                Edit
              </a>

            </CTableDataCell>
          </CTableRow>
        </CTableBody>
      </CTable>
    </div>
  </template>
  
  <script setup>
  
  defineProps({
    users: {
      type: Array,
      required: true
    }
  });
  </script>
  
  <style scoped>
  .form-control,
  .form-select {
    max-width: 80%;
  }
  
  .btn {
    max-width: 100px; 
    white-space: nowrap; 
  }
  </style>