<script setup>
import { onMounted, ref } from 'vue'
import router from '@/router'

const breadcrumbs = ref()

const getBreadcrumbs = () => {
  return router.currentRoute.value.matched.map((route) => {
    const routeParams = router.currentRoute.value.params;
    if(route.path.includes(":id") && routeParams.id){
      return {
        active: true,
        name: routeParams.id,
        path: `${router.options.history.base}${route.path}`,
      }
    }
    return {
      active: route.path === router.currentRoute.value.fullPath,
      name: route.name,
      path: `${router.options.history.base}${route.path}`,
    }
  })
}

router.afterEach(() => {
  breadcrumbs.value = getBreadcrumbs()
})

onMounted(() => {
  breadcrumbs.value = getBreadcrumbs()
})
</script>

<template>
  <CBreadcrumb class="my-0">
    <CBreadcrumbItem
      v-for="item in breadcrumbs"
      :key="item"
      :href="item.active ? '' : item.path"
      :active="item.active"
    >
    <RouterLink :to="item.path" v-if="!item.active">{{ item.name }}</RouterLink>
    <span v-else>{{ item.name }}</span>
    </CBreadcrumbItem>
  </CBreadcrumb>
</template>