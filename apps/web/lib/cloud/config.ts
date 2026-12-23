// apps/web/lib/cloud/config.ts
//
// Kept dependency-free on purpose: the sync module imports this and must not
// pull in a provider implementation (the sync tests mock the provider module).

export const CLOUD_NOT_CONFIGURED_MESSAGE =
  "Cloud sync is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable sign-in and sync.";

export function isCloudConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
