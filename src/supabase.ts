import { createClient } from "@supabase/supabase-js";

// Both values are meant to be public. Row-level security protects the data.
export const supabase = createClient(
  "https://cpwmauucvvhuwyqkahov.supabase.co",
  "sb_publishable_tpN0HRoFhePOz3c3-J1fwQ_ksDqvwl8",
  { auth: { flowType: "pkce" } },
);
