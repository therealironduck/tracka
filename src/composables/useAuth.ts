import type { User } from "@supabase/supabase-js";

import { isAuthImplicitGrantRedirectError, isAuthRetryableFetchError } from "@supabase/supabase-js";
import { readonly, ref, shallowReadonly, shallowRef } from "vue";

import { AUTH_STORAGE_KEY, supabase } from "../supabase";

// Outside the composable, so that all components share the same state.
const user = shallowRef<User | null>(null);
const error = ref("");

/** The user of the last session, which may have expired. */
function readStoredUser() {
  try {
    const session = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) ?? "null") as {
      user?: User;
    } | null;
    return session?.user ?? null;
  } catch {
    return null;
  }
}

/** Call once at startup and wait for it before mounting the app. */
async function init() {
  user.value = readStoredUser();

  supabase.auth.onAuthStateChange((event, session) => {
    // Has no session if refreshing it failed, even if that was only because the device is offline.
    // loadSession() tells the two apart.
    if (event === "INITIAL_SESSION") return;
    user.value = session?.user ?? null;
    if (event === "SIGNED_IN") error.value = "";
  });

  // Offline, refreshing an expired session takes about 25 seconds to give up. Signed-in users don't
  // have to wait for it. Without a stored user, this may be the redirect back from Google.
  const sessionLoaded = loadSession();
  if (!user.value) await sessionLoaded;
}

async function loadSession() {
  const { error: initError } = await supabase.auth.initialize();
  if (initError) {
    console.error(initError);
    // New sign-ups are turned off in Supabase, so unknown Google accounts end up here.
    // Despite its name, the library uses this error class for every failed redirect.
    const noAccess =
      isAuthImplicitGrantRedirectError(initError) && initError.details?.code === "signup_disabled";
    error.value = noAccess
      ? "This account doesn't have access to Tracka."
      : "Sign-in failed. Please try again.";
    // Drop the error parameters so a reload doesn't show the message again.
    history.replaceState(null, "", location.pathname);
  }

  const { data, error: sessionError } = await supabase.auth.getSession();
  // Stay signed in if Supabase couldn't be reached. It tries again on its own.
  if (!isAuthRetryableFetchError(sessionError)) user.value = data.session?.user ?? null;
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
    // Offline, only telling the server fails. The user is signed out on this device anyway.
    if (user.value) error.value = "Sign-out failed. Please try again.";
  }
}

export function useAuth() {
  return {
    user: shallowReadonly(user),
    error: readonly(error),
    init,
    signInWithGoogle,
    signOut,
  };
}
