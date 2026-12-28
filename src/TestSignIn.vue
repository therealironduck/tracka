<script setup lang="ts">
import { signInAsTestUser } from "./auth";
</script>

<template>
  <button type="button" @click="signInAsTestUser">Sign in as test user</button>
</template>

<style scoped>
button {
  margin-top: 0.75rem;
  border-style: dashed;
}
</style>
