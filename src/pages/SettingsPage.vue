<script setup lang="ts">
import BaseButton from "../BaseButton.vue";
import { useAuth } from "../composables/useAuth";

const { user, error, signOut } = useAuth();
</script>

<template>
  <h1 class="text-2xl font-bold">Settings</h1>
  <section
    class="mt-6 rounded-xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900"
  >
    <h2 class="font-medium">Account</h2>
    <p class="mt-1 wrap-anywhere text-stone-600 dark:text-stone-400">
      Signed in as {{ user?.email }}
    </p>
    <BaseButton class="mt-4" @click="signOut">Sign out</BaseButton>
    <p v-if="error" class="mt-4 text-red-700 dark:text-red-300" role="alert">{{ error }}</p>
  </section>
</template>
