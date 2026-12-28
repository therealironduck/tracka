<script setup lang="ts">
import { useTestSignIn } from "./composables/useTestSignIn";

const { error, signIn } = useTestSignIn();
</script>

<template>
  <button type="button" @click="signIn">Sign in as test user</button>
  <p v-if="error" class="error" role="alert">{{ error }}</p>
</template>

<style scoped>
button {
  margin-top: 0.75rem;
  border-style: dashed;
}
</style>
