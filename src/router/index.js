import { createRouter, createWebHistory } from "vue-router";

//my imports
import MainLogin from "../views/pages/MainLogin.vue";
import Page404 from "../views/pages/Page404.vue";
import Page500 from "../views/pages/Page500.vue";
// import admindashoard from "../views/pages/AdminDashboard.vue";
import { useAuthStore } from "../stores/authStore";
import { useSessionStore } from "../stores/sessionStore";
import MainLoader from "../components/Loader/MainLoader.vue";
import PendingView from "../views/pages/Pending.vue";
import DefaultLayout from "../layouts/DefaultLayout.vue";
import ChildLayout from "../layouts/ChildLayout.vue";
import Agencytable from "../views/agency/Agencytable.vue";
import AgencyDetails from "../views/agency/AgencyDetails.vue";
import Applications from "../views/applications/Applicationstable.vue"
import ApplicationsDetails from "../views/applications/ApplicationsDetails.vue";
import Wholesalers_GAs from "../views/wholesalers_GAs/Wholesalers_GAs.vue";
import Carriers from "../views/carriers/Carriers.vue";
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: DefaultLayout,
      redirect: "dashboard",
    },
    {
      path: "/login",
      name: "login",
      component: MainLogin,
    },
    {
      path: "/404",
      name: "page404",
      component: Page404,
    },
    {
      path: "/500",
      name: "page500",
      component: Page500,
    },
    {
      // Catch Magic Link Auth redirect
      path: "/auth/magiclink",
      name: "authMagicLink",
      component: MainLoader,
    },
    {
      path: "/dashboard",
      name: "dashboard",
      component: DefaultLayout,
      children: [
        {
          path: "/welcome",
          name: "welcome",
          component: () =>
            import(
              /* webpackChunkName: "dashboard" */ "@/views/dashboard/Welcome.vue"
            ),
        },
        {
          path: "/agencies",
          name: "agencies",
          component: ChildLayout,
          redirect: { name: "agencies-details" },
          children: [
            {
              path: "",
              name: "",
              component: Agencytable,
            },
            {
              path: ":id",
              name: "agencies-details",
              component: AgencyDetails,
            }
          ]
        },
        {
          path: "/applications",
          name: "applications",
          component: ChildLayout,
          redirect: { name: "applications-details" }, 
          children: [
            {
              path: "", 
              name: "", 
              component: Applications, 
            },
            {
              path: ":id", 
              name: "applications-details",
              component: ApplicationsDetails 
            }
          ]
        },
        {
          path: "/wholesalers-gas",
          name: "wholesalers-gas",
          component: ChildLayout,
          redirect: { name: "wholesalers-gas" }, 
          children: [
            {
              path: "", 
              name: "", 
              component: Wholesalers_GAs, 
            }
          ]
        },
        {
          path: "/carriers",
          name: "carriers",
          component: ChildLayout,
          redirect: { name: "carriers" }, 
          children: [
            {
              path: "", 
              name: "", 
              component: Carriers, 
            }
          ]
        }
      ],
      redirect: { name: "welcome" },
    },
    {
      path: "/pending",
      name: "pending",
      component: PendingView,
    },

    // Unrecognized path automatically redirect to Applications
    { path: "/:pathMatch(.*)*", component: Page404 },
  ],
});


router.beforeEach(async (to) => {
  const authStore = useAuthStore();
  const sessionStore = useSessionStore();

  // check for Token
  if (to.name === "authMagicLink") {
    authStore.$reset();
    sessionStore.$reset();
    sessionStore.getSessionToken(to.query.token, to.query.stytch_token_type);
  }

  // Check user auth data
  if (sessionStore.authToken && authStore.authToken === null) {
    authStore.authIsLoading = true;
    await authStore.checkSessionAuth();
    authStore.authIsLoading = false;
  }

  // Open routes
  var openRoutes = ["login", "authMagicLink"];
  var waitingRoutes = ["pending", "agencycreate"];

  // User hasn't login nor click magic link

  if (authStore.authToken === null && !openRoutes.includes(to.name)) {
    return { name: "login" };
  }

  // User has clicked on magic link and is pending
  // or if not yet approved

  if (
    authStore.authToken !== null &&
    authStore.authIsLoading &&
    !waitingRoutes.includes(to.name)
  ) {
    return { name: "pending" };
  }

  // user is in pending and is approved

  if (
    authStore.authToken !== null &&
    !authStore.authIsLoading &&
    waitingRoutes.includes(to.name)
  ) {
    return { name: "dashboard" };
  }

  if (
    authStore.authToken !== null &&
    !authStore.authIsLoading &&
    to.name === "login"
  ) {
    return { name: "dashboard" };
  }
});

export default router

// import { h, resolveComponent } from 'vue'
// import { createRouter, createWebHashHistory } from 'vue-router'

// import i18next from '@/i18n';
// import DefaultLayout from '@/layouts/DefaultLayout'

// const routes = [
//   {
//     path: '/',
//     name: () => i18next.t('home'),
//     component: DefaultLayout,
//     redirect: '/dashboard',
//     children: [
//       {
//         path: '/dashboard',
//         name: () => i18next.t('dashboard'),
//         // route level code-splitting
//         // this generates a separate chunk (about.[hash].js) for this route
//         // which is lazy-loaded when the route is visited.
//         component: () =>
//           import(
//             /* webpackChunkName: "dashboard" */ '@/views/dashboard/Dashboard.vue'
//           ),
//       },
//       {
//         path: '/theme',
//         name: () => i18next.t('theme'),
//         redirect: '/theme/typography',
//       },
//       {
//         path: '/theme/colors',
//         name: () => i18next.t('colors'),
//         component: () => import('@/views/theme/Colors.vue'),
//       },
//       {
//         path: '/theme/typography',
//         name: () => i18next.t('typography'),
//         component: () => import('@/views/theme/Typography.vue'),
//       },
//       {
//         path: '/base',
//         name: () => i18next.t('base'),
//         component: {
//           render() {
//             return h(resolveComponent('router-view'))
//           },
//         },
//         redirect: '/base/breadcrumbs',
//         children: [
//           {
//             path: '/base/accordion',
//             name: 'Accordion',
//             component: () => import('@/views/base/Accordion.vue'),
//           },
//           {
//             path: '/base/breadcrumbs',
//             name: 'Breadcrumbs',
//             component: () => import('@/views/base/Breadcrumbs.vue'),
//           },
//           {
//             path: '/base/cards',
//             name: 'Cards',
//             component: () => import('@/views/base/Cards.vue'),
//           },
//           {
//             path: '/base/carousels',
//             name: 'Carousels',
//             component: () => import('@/views/base/Carousels.vue'),
//           },
//           {
//             path: '/base/collapses',
//             name: 'Collapses',
//             component: () => import('@/views/base/Collapses.vue'),
//           },
//           {
//             path: '/base/list-groups',
//             name: 'List Groups',
//             component: () => import('@/views/base/ListGroups.vue'),
//           },
//           {
//             path: '/base/navs',
//             name: 'Navs',
//             component: () => import('@/views/base/Navs.vue'),
//           },
//           {
//             path: '/base/paginations',
//             name: 'Paginations',
//             component: () => import('@/views/base/Paginations.vue'),
//           },
//           {
//             path: '/base/placeholders',
//             name: 'Placeholders',
//             component: () => import('@/views/base/Placeholders.vue'),
//           },
//           {
//             path: '/base/popovers',
//             name: 'Popovers',
//             component: () => import('@/views/base/Popovers.vue'),
//           },
//           {
//             path: '/base/progress',
//             name: 'Progress',
//             component: () => import('@/views/base/Progress.vue'),
//           },
//           {
//             path: '/base/spinners',
//             name: 'Spinners',
//             component: () => import('@/views/base/Spinners.vue'),
//           },
//           {
//             path: '/base/tables',
//             name: 'Tables',
//             component: () => import('@/views/base/Tables.vue'),
//           },
//           {
//             path: '/base/tabs',
//             name: 'Tabs',
//             component: () => import('@/views/base/Tabs.vue'),
//           },
//           {
//             path: '/base/tooltips',
//             name: 'Tooltips',
//             component: () => import('@/views/base/Tooltips.vue'),
//           },
//         ],
//       },
//       {
//         path: '/buttons',
//         name: () => i18next.t('buttons'),
//         component: {
//           render() {
//             return h(resolveComponent('router-view'))
//           },
//         },
//         redirect: '/buttons/standard-buttons',
//         children: [
//           {
//             path: '/buttons/standard-buttons',
//             name: 'Buttons',
//             component: () => import('@/views/buttons/Buttons.vue'),
//           },
//           {
//             path: '/buttons/dropdowns',
//             name: 'Dropdowns',
//             component: () => import('@/views/buttons/Dropdowns.vue'),
//           },
//           {
//             path: '/buttons/button-groups',
//             name: 'Button Groups',
//             component: () => import('@/views/buttons/ButtonGroups.vue'),
//           },
//         ],
//       },
//       {
//         path: '/forms',
//         name: () => i18next.t('forms'),
//         component: {
//           render() {
//             return h(resolveComponent('router-view'))
//           },
//         },
//         redirect: '/forms/form-control',
//         children: [
//           {
//             path: '/forms/form-control',
//             name: 'Form Control',
//             component: () => import('@/views/forms/FormControl.vue'),
//           },
//           {
//             path: '/forms/select',
//             name: 'Select',
//             component: () => import('@/views/forms/Select.vue'),
//           },
//           {
//             path: '/forms/multi-select',
//             name: 'Multi Select',
//             component: () => import('@/views/forms/MultiSelect.vue'),
//           },
//           {
//             path: '/forms/checks-radios',
//             name: 'Checks & Radios',
//             component: () => import('@/views/forms/ChecksRadios.vue'),
//           },
//           {
//             path: '/forms/range',
//             name: 'Range',
//             component: () => import('@/views/forms/Range.vue'),
//           },
//           {
//             path: '/forms/input-group',
//             name: 'Input Group',
//             component: () => import('@/views/forms/InputGroup.vue'),
//           },
//           {
//             path: '/forms/floating-labels',
//             name: 'Floating Labels',
//             component: () => import('@/views/forms/FloatingLabels.vue'),
//           },
//           {
//             path: '/forms/date-picker',
//             name: 'Date Picker',
//             component: () => import('@/views/forms/DatePicker.vue'),
//           },
//           {
//             path: '/forms/date-range-picker',
//             name: 'Date Range Picker',
//             component: () => import('@/views/forms/DateRangePicker.vue'),
//           },
//           {
//             path: '/forms/time-picker',
//             name: 'Time Picker',
//             component: () => import('@/views/forms/TimePicker.vue'),
//           },
//           {
//             path: '/forms/layout',
//             name: 'Layout',
//             component: () => import('@/views/forms/Layout.vue'),
//           },
//           {
//             path: '/forms/validation',
//             name: 'Validation',
//             component: () => import('@/views/forms/Validation.vue'),
//           },
//         ],
//       },
//       {
//         path: '/charts',
//         name: () => i18next.t('charts'),
//         component: () => import('@/views/charts/Charts.vue'),
//       },
//       {
//         path: '/icons',
//         name: () => i18next.t('icons'),
//         component: {
//           render() {
//             return h(resolveComponent('router-view'))
//           },
//         },
//         redirect: '/icons/coreui-icons',
//         children: [
//           {
//             path: '/icons/coreui-icons',
//             name: 'CoreUI Icons',
//             component: () => import('@/views/icons/CoreUIIcons.vue'),
//           },
//           {
//             path: '/icons/brands',
//             name: 'Brands',
//             component: () => import('@/views/icons/Brands.vue'),
//           },
//           {
//             path: '/icons/flags',
//             name: 'Flags',
//             component: () => import('@/views/icons/Flags.vue'),
//           },
//         ],
//       },
//       {
//         path: '/notifications',
//         name: () => i18next.t('notifications'),
//         component: {
//           render() {
//             return h(resolveComponent('router-view'))
//           },
//         },
//         redirect: '/notifications/alerts',
//         children: [
//           {
//             path: '/notifications/alerts',
//             name: 'Alerts',
//             component: () => import('@/views/notifications/Alerts.vue'),
//           },
//           {
//             path: '/notifications/badges',
//             name: 'Badges',
//             component: () => import('@/views/notifications/Badges.vue'),
//           },
//           {
//             path: '/notifications/modals',
//             name: 'Modals',
//             component: () => import('@/views/notifications/Modals.vue'),
//           },
//           {
//             path: '/notifications/toasts',
//             name: 'Toasts',
//             component: () => import('@/views/notifications/Toasts.vue'),
//           },
//         ],
//       },
//       {
//         path: '/widgets',
//         name: () => i18next.t('widgets'),
//         component: () => import('@/views/widgets/Widgets.vue'),
//       },
//       {
//         path: '/smart-table',
//         name: 'Smart Table',
//         component: () => import('@/views/smart-table/SmartTable.vue'),
//       },
//       {
//         path: '/calendar',
//         name: () => i18next.t('calendar'),
//         component: () => import('@/views/plugins/Calendar.vue'),
//       },
//       {
//         path: 'apps',
//         name: () => i18next.t('apps'),
//         redirect: '/apps/invoicing/invoice',
//         component: {
//           render() {
//             return h(resolveComponent('router-view'))
//           },
//         },
//         children: [
//           {
//             path: 'invoicing',
//             redirect: '/apps/invoicing/invoice',
//             name: 'Invoicing',
//             component: {
//               render() {
//                 return h(resolveComponent('router-view'))
//               },
//             },
//             children: [
//               {
//                 path: 'invoice',
//                 name: 'Invoice',
//                 component: () => import('@/views/apps/invoicing/Invoice.vue'),
//               },
//             ],
//           },
//         ],
//       },
//     ],
//   },
//   {
//     path: '/pages',
//     redirect: '/pages/404',
//     name: 'Pages',
//     component: {
//       render() {
//         return h(resolveComponent('router-view'))
//       },
//     },
//     children: [
//       {
//         path: '404',
//         name: 'Page404',
//         component: () => import('@/views/pages/Page404'),
//       },
//       {
//         path: '500',
//         name: 'Page500',
//         component: () => import('@/views/pages/Page500'),
//       },
//       {
//         path: 'login',
//         name: 'Login',
//         component: () => import('@/views/pages/Login'),
//       },
//       {
//         path: 'register',
//         name: 'Register',
//         component: () => import('@/views/pages/Register'),
//       },
//     ],
//   },
//   {
//     path: '/apps/email',
//     redirect: '/apps/email/inbox',
//     name: 'Email',
//     component: () => import('@/views/apps/email/EmailApp.vue'),
//     children: [
//       {
//         path: 'compose',
//         name: 'Compose',
//         component: () => import('@/views/apps/email/Compose.vue'),
//       },
//       {
//         path: 'inbox',
//         name: 'Inbox',
//         component: () => import('@/views/apps/email/Inbox.vue'),
//       },
//       {
//         path: 'message',
//         name: 'Message',
//         component: () => import('@/views/apps/email/Message.vue'),
//       },
//     ],
//   },
// ]

// const router = createRouter({
//   history: createWebHashHistory(import.meta.env.BASE_URL),
//   routes,
//   scrollBehavior() {
//     // always scroll to top
//     return { top: 0 }
//   },
// })

// export default router
