import type { User } from "@supabase/supabase-js";

import { isAuthImplicitGrantRedirectError } from "@supabase/supabase-js";
import { ref, shallowRef } from "vue";

import { supabase } from "./supabase";

export const user = shallowRef<User | null>(null);
/** False until the stored session, or the one from Google's redirect, has been read. */
export const authReady = ref(false);
export const authError = ref("");

export async function initAuth() {
  supabase.auth.onAuthStateChange((_event, session) => {
    user.value = session?.user ?? null;
  });

  try {
    const { error } = await supabase.auth.initialize();
    if (error) {
      console.error(error);
      // New sign-ups are turned off in Supabase, so unknown Google accounts end up here.
      // Despite its name, the library uses this error class for every failed redirect.
      const noAccess =
        isAuthImplicitGrantRedirectError(error) && error.details?.code === "signup_disabled";
      authError.value = noAccess
        ? "This account doesn't have access to Tracka."
        : "Sign-in failed. Please try again.";
      // Drop the error parameters so a reload doesn't show the message again.
      history.replaceState(null, "", location.pathname);
    }

    const { data } = await supabase.auth.getSession();
    user.value = data.session?.user ?? null;
  } finally {
    authReady.value = true;
  }
}

/** Leaves the page for Google. Returns false if that didn't work. */
export async function signInWithGoogle() {
  authError.value = "";
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    // Has to match Supabase's allowed redirect URLs exactly, so no trailing slash.
    options: { redirectTo: location.origin },
  });
  if (error) {
    console.error(error);
    authError.value = "Could not reach Google. Please try again.";
  }
  return !error;
}

/** Development only. Callers check `import.meta.env.DEV`, so builds contain neither this nor the credentials. */
export async function signInAsTestUser() {
  authError.value = "";
  const { error } = await supabase.auth.signInWithPassword({
    email: import.meta.env.VITE_TEST_USER_EMAIL ?? "",
    password: import.meta.env.VITE_TEST_USER_PASSWORD ?? "",
  });
  if (error) {
    console.error(error);
    authError.value = `Test sign-in failed: ${error.message}`;
  }
}

/** Signs out on this device only. */
export async function signOut() {
  authError.value = "";
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) {
    console.error(error);
    authError.value = "Sign-out failed. Please try again.";
  }
}
