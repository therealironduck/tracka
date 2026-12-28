import type { User } from "@supabase/supabase-js";

import { isAuthImplicitGrantRedirectError } from "@supabase/supabase-js";
import { readonly, ref, shallowReadonly, shallowRef } from "vue";

import { supabase } from "../supabase";

// Outside the composable, so that all components share the same state.
const user = shallowRef<User | null>(null);
const ready = ref(false);
const error = ref("");

/** Call once at startup, before the app is mounted. */
async function init() {
  supabase.auth.onAuthStateChange((event, session) => {
    user.value = session?.user ?? null;
    if (event === "SIGNED_IN") error.value = "";
  });

  try {
    const { error: initError } = await supabase.auth.initialize();
    if (initError) {
      console.error(initError);
      // New sign-ups are turned off in Supabase, so unknown Google accounts end up here.
      // Despite its name, the library uses this error class for every failed redirect.
      const noAccess =
        isAuthImplicitGrantRedirectError(initError) &&
        initError.details?.code === "signup_disabled";
      error.value = noAccess
        ? "This account doesn't have access to Tracka."
        : "Sign-in failed. Please try again.";
      // Drop the error parameters so a reload doesn't show the message again.
      history.replaceState(null, "", location.pathname);
    }

    const { data } = await supabase.auth.getSession();
    user.value = data.session?.user ?? null;
  } finally {
    ready.value = true;
  }
}

/** Leaves the page for Google. Returns false if that didn't work. */
async function signInWithGoogle() {
  error.value = "";
  const { error: signInError } = await supabase.auth.signInWithOAuth({
    provider: "google",
    // Has to match Supabase's allowed redirect URLs exactly, so no trailing slash.
    options: { redirectTo: location.origin },
  });
  if (signInError) {
    console.error(signInError);
    error.value = "Could not reach Google. Please try again.";
  }
  return !signInError;
}

/** Signs out on this device only. */
async function signOut() {
  error.value = "";
  const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
  if (signOutError) {
    console.error(signOutError);
    error.value = "Sign-out failed. Please try again.";
  }
}

export function useAuth() {
  return {
    user: shallowReadonly(user),
    /** False until the stored session, or the one from Google's redirect, has been read. */
    ready: readonly(ready),
    error: readonly(error),
    init,
    signInWithGoogle,
    signOut,
  };
}
