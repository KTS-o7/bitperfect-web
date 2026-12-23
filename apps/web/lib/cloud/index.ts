// apps/web/lib/cloud/index.ts
//
// Picks the cloud provider at runtime. When no provider is configured the app
// runs local-only: sign-in is hidden and sync is disabled, but everything
// else keeps working.

import { isCloudConfigured } from "./config";
import { disabledAuth } from "./disabled";
import { supabaseAuth } from "./supabase";
import type { CloudAuth } from "./types";

export function getCloudAuth(): CloudAuth {
  return isCloudConfigured() ? supabaseAuth : disabledAuth;
}

export { isCloudConfigured, CLOUD_NOT_CONFIGURED_MESSAGE } from "./config";
export type { CloudAuth, CloudAuthResult, CloudSession, CloudUser } from "./types";
