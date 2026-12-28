<script setup lang="ts">
import AppLayout from "./AppLayout.vue";
import { useAuth } from "./composables/useAuth";
import LoginScreen from "./LoginScreen.vue";
import UpdatePrompt from "./UpdatePrompt.vue";

const { user } = useAuth();
</script>

<template>
  <AppLayout v-if="user" />
  <LoginScreen v-else />
  <UpdatePrompt />
</template>
