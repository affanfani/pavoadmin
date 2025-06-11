import { defineStore } from "pinia";
import { useSessionStore } from "./sessionStore";
import router from "../router";
import axios from "axios";
import { useToastStore } from "./toastStore";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    authIsLoading: false,
    
    magicLinkSent: false,
    emailLogin: null,

    // auth Session
    authToken: null,
  }),

  actions: {
    async sendMagicLink(userEmail) {
      const toast = useToastStore();
      await axios
        .post(import.meta.env.VITE_PAVO_API_URL + "/api/v1/admin/login", {
          email: userEmail,
          referral: null
        })
        .then((res) => {
          if (res.status === 200) {
            this.emailLogin = userEmail;
            this.magicLinkSent = true;
          } 
        })
        .catch((e) => {
          toast.showToastNotification('Login Error', e?.response?.statusText ?? 'Unauthorized')
        });
      return true;
    },

    // Resend Magic Link
    async resendMagicLink() {
      const sendMagicLink = await this.sendMagicLink(this.emailLogin);
      return sendMagicLink ? true : false;
    },

    // startSessionFrom Magic Link
    async magicLinkAuth() {},

    // checkSession Auth Data
    async checkSessionAuth() {
      // get session Token if null
      /*if (!this.authToken) {
        const sessionStore = useSessionStore();
        this.authToken = sessionStore.getAuthToken;
      }*/
      if (!this.authToken) {
        const sessionStore = useSessionStore();
        const sessionToken = sessionStore.getAuthToken;

        if (sessionToken) {
          this.authToken = sessionToken;
        } else {
          this.signOutUser();
          return;
        }
      }

      await axios
        // Post to API to check session auth data
        .post(import.meta.env.VITE_PAVO_API_URL + "/api/v1/admin/session/check", "", {
          headers: {
            Authorization: "Bearer " + this.authToken,
          },
        })
        .then((res) => {
          if (res.status === 200) {

            this.buildAuth(res.data);
          }
        })
        .catch((e) => {
          this.signOutUser();
        });
      return;
    },

    // Stytch GoogleSSO login
    async loginGoogleSSO() {
      window.location.href =
        import.meta.env.VITE_STYTCH_GOOGLE_SSO +
        "&login_redirect_url=" +
        import.meta.env.VITE_STYTCH_GOOGLE_SSO_REDIRECT +
        "&signup_redirect_url=" +
        import.meta.env.VITE_STYTCH_GOOGLE_SSO_REDIRECT;
    },


    // Signout User
    signOutUser() {
      const sessionStore = useSessionStore();
      sessionStore.$reset();
      this.$reset();
      router.push({ name: "login" });
    },

    initAuthStore() {
      if (!this.authToken) {
        const sessionStore = useSessionStore();
        const sessionToken = sessionStore.getAuthToken;
        if (sessionToken) {
          this.authToken = sessionToken;
        }
      }
    }
  },

  getters: {
    getLoginSignupEmail(state) {
      return state.emailLogin;
    },
    getMagicLinkSent(state) {
      return state.magicLinkSent;
    },
    getAuthToken(state) {
      return state.authToken;
    },
    getAuthIsLoading(state) {
      return state.authIsLoading;
    },
  },
  persist: {
    storage: localStorage,
    key: "pavoAuth",
  },
});
