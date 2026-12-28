<script setup lang="ts">
import { authError, authReady, signOut, user } from "./auth";
import LoginScreen from "./LoginScreen.vue";
</script>

<template>
  <template v-if="authReady">
    <main v-if="user">
      <img src="/logo.svg" alt="" width="96" height="96" />
      <h1>Tracka</h1>
      <p>Signed in as {{ user.email }}</p>
      <button type="button" @click="signOut">Sign out</button>
      <p v-if="authError" class="error" role="alert">{{ authError }}</p>
    </main>
    <LoginScreen v-else />
  </template>
</template>

<style scoped>
button {
  margin-top: 2rem;
}
</style>
