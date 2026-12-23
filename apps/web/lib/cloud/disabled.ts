// apps/web/lib/cloud/disabled.ts
import type { CloudAuth } from "./types";
import { CLOUD_NOT_CONFIGURED_MESSAGE } from "./config";

// Local-only mode: no provider configured, so there is nothing to sign in to
// and nothing to sync. Every entry point fails soft instead of crashing.
export const disabledAuth: CloudAuth = {
  enabled: false,

  async getSession() {
    return { user: null };
  },

  onAuthStateChange() {
    return () => {};
  },

  async signIn() {
    return { error: CLOUD_NOT_CONFIGURED_MESSAGE };
  },

  async signUp() {
    return { error: CLOUD_NOT_CONFIGURED_MESSAGE };
  },

  async signInWithGoogle() {
    // Nothing to sign in to.
  },

  async signOut() {
    // Nothing to sign out of.
  },
};
