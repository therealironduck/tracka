import { ref } from "vue";

import { supabase } from "../supabase";

/**
 * Development only. Kept out of `useAuth` because builds would then contain the credentials.
 * Import it only from `TestSignIn.vue`, which builds leave out.
 */
export function useTestSignIn() {
  const error = ref("");

  async function signIn() {
    error.value = "";
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: import.meta.env.VITE_TEST_USER_EMAIL ?? "",
      password: import.meta.env.VITE_TEST_USER_PASSWORD ?? "",
    });
    if (signInError) {
      console.error(signInError);
      error.value = `Test sign-in failed: ${signInError.message}`;
    }
  }

  return { error, signIn };
}
