<script setup lang="ts">
import BaseButton from "./BaseButton.vue";
import { useAppUpdate } from "./composables/useAppUpdate";

const { updateAvailable, update, dismiss } = useAppUpdate();
</script>

<template>
  <!-- Always rendered, because screen readers only announce changes inside an existing region.
       On phones it sits above the tab bar. -->
  <div
    role="status"
    class="fixed inset-x-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 md:right-6 md:bottom-6 md:left-auto md:w-96"
  >
    <div
      v-if="updateAvailable"
      class="rounded-xl border border-stone-200 bg-white p-4 shadow-lg dark:border-stone-700 dark:bg-stone-900"
    >
      <p class="font-medium">Update available</p>
      <p class="mt-1 text-stone-600 dark:text-stone-400">
        Updating reloads the app. Unsaved input is lost.
      </p>
      <div class="mt-4 flex gap-3">
        <BaseButton class="flex-1" @click="dismiss">Later</BaseButton>
        <BaseButton class="flex-1" @click="update">Update</BaseButton>
      </div>
    </div>
  </div>
</template>
