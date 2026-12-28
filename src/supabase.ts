import { createClient } from "@supabase/supabase-js";

import type { Database } from "./database.types";

// Supabase's default. Set here because useAuth() reads the stored session itself.
export const AUTH_STORAGE_KEY = "sb-cpwmauucvvhuwyqkahov-auth-token";

// Both values are meant to be public. Row-level security protects the data.
export const supabase = createClient<Database>(
  "https://cpwmauucvvhuwyqkahov.supabase.co",
  "sb_publishable_tpN0HRoFhePOz3c3-J1fwQ_ksDqvwl8",
  { auth: { flowType: "pkce", storageKey: AUTH_STORAGE_KEY } },
);
