<script setup lang="ts">
import BaseButton from "./BaseButton.vue";
import { useAuth } from "./composables/useAuth";
import LoginScreen from "./LoginScreen.vue";

const { user, ready, error, signOut } = useAuth();
</script>

<template>
  <template v-if="ready">
    <main
      v-if="user"
      class="flex min-h-dvh flex-col items-center justify-center px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center"
    >
      <img src="/logo.svg" alt="" width="96" height="96" />
      <h1 class="mt-5 mb-1 text-3xl font-bold">Tracka</h1>
      <p class="text-stone-600 dark:text-stone-400">Signed in as {{ user.email }}</p>
      <BaseButton class="mt-8" @click="signOut">Sign out</BaseButton>
      <p v-if="error" class="mt-4 text-red-700 dark:text-red-300" role="alert">{{ error }}</p>
    </main>
    <LoginScreen v-else />
  </template>
</template>
