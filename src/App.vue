<script setup lang="ts">
import { useAuth } from "./composables/useAuth";
import LoginScreen from "./LoginScreen.vue";

const { user, ready, error, signOut } = useAuth();
</script>

<template>
  <template v-if="ready">
    <main v-if="user">
      <img src="/logo.svg" alt="" width="96" height="96" />
      <h1>Tracka</h1>
      <p>Signed in as {{ user.email }}</p>
      <button type="button" @click="signOut">Sign out</button>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
    </main>
    <LoginScreen v-else />
  </template>
</template>

<style scoped>
button {
  margin-top: 2rem;
}
</style>
