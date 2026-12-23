// apps/web/lib/cloud/supabase.ts
import { createClient } from "@/lib/supabase/client";
import type { CloudAuth, CloudAuthResult, CloudSession, CloudUser } from "./types";

function toCloudUser(user: unknown): CloudUser | null {
  if (!user || typeof user !== "object") return null;
  return user as CloudUser;
}

export const supabaseAuth: CloudAuth = {
  enabled: true,

  async getSession(): Promise<CloudSession> {
    const { data } = await createClient().auth.getUser();
    return { user: toCloudUser(data.user) };
  },

  onAuthStateChange(callback) {
    const {
      data: { subscription },
    } = createClient().auth.onAuthStateChange((_event, session) => {
      callback({ user: toCloudUser(session?.user) });
    });
    return () => subscription.unsubscribe();
  },

  async signIn(email, password): Promise<CloudAuthResult> {
    const { error } = await createClient().auth.signInWithPassword({
      email,
      password,
    });
    return { error: error?.message ?? null };
  },

  async signUp(email, password, name): Promise<CloudAuthResult> {
    const { error } = await createClient().auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });
    return { error: error?.message ?? null };
  },

  async signInWithGoogle() {
    await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  },

  async signOut() {
    await createClient().auth.signOut();
  },
};
