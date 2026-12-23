// apps/web/lib/cloud/types.ts
//
// The cloud layer is pluggable. The app core (player, library, playlists) is
// local-first and never depends on a cloud provider being configured.
//
// To add another provider (Cloudflare Workers + D1, for example), implement
// CloudAuth in a new module and register it in ./index.ts.

export interface CloudUser {
  id: string;
  email: string | null;
  user_metadata?: {
    avatar_url?: string;
    full_name?: string;
    [key: string]: unknown;
  };
}

export interface CloudSession {
  user: CloudUser | null;
}

export interface CloudAuthResult {
  /** Human readable error, or null on success. */
  error: string | null;
}

export interface CloudAuth {
  /** False when no provider is configured: the app runs in local-only mode. */
  readonly enabled: boolean;
  getSession(): Promise<CloudSession>;
  /** Returns an unsubscribe function. */
  onAuthStateChange(callback: (session: CloudSession) => void): () => void;
  signIn(email: string, password: string): Promise<CloudAuthResult>;
  signUp(email: string, password: string, name?: string): Promise<CloudAuthResult>;
  signInWithGoogle(): Promise<void>;
  signOut(): Promise<void>;
}
