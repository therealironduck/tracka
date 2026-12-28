<script setup lang="ts">
import BaseButton from "./BaseButton.vue";
import { useTestSignIn } from "./composables/useTestSignIn";

const { error, signIn } = useTestSignIn();
</script>

<template>
  <BaseButton class="mt-3 border-dashed" @click="signIn">Sign in as test user</BaseButton>
  <p v-if="error" class="mt-4 text-red-700 dark:text-red-300" role="alert">{{ error }}</p>
</template>
