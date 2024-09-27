import { createRouter, createWebHistory } from "vue-router";

//my imports
import MainLogin from "../views/pages/MainLogin.vue";
import Page404 from "../views/pages/Page404.vue";
import Page500 from "../views/pages/Page500.vue";
import admindashoard from "../views/pages/AdminDashboard.vue";
import { useAuthStore } from "../stores/authStore";
import { useSessionStore } from "../stores/sessionStore";
import MainLoader from "../components/Loader/MainLoader.vue";
import PendingView from "../views/pages/Pending.vue";
import DefaultLayout from "../layouts/DefaultLayout.vue";
import ChildLayout from "../layouts/ChildLayout.vue";
import Agencytable from "../views/agency/Agencytable.vue";
import AgencyDetails from "../views/agency/AgencyDetails.vue";
import applications from "../views/applications/applications.vue";
import ApplicationsDetails from "../views/applications/ApplicationsDetails.vue";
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
              component: applications, 
            },
            {
              path: ":id", 
              name: "applications-details",
              component: ApplicationsDetails 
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

export default router;
