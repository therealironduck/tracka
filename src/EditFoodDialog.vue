<script setup lang="ts">
import { ref } from "vue";

import type { FoodEntry } from "./composables/useFoodLog";

import AmountForm from "./AmountForm.vue";
import BaseButton from "./BaseButton.vue";
import BaseDialog from "./BaseDialog.vue";
import { useFoodLog } from "./composables/useFoodLog";

const props = defineProps<{ entry: FoodEntry }>();
const emit = defineEmits<{ close: [] }>();

const { updateAmount, remove } = useFoodLog();

const saving = ref(false);
const error = ref("");

/** Closes the dialog if the change was saved. */
async function save(change: () => Promise<boolean>) {
  if (saving.value) return;
  saving.value = true;
  error.value = "";
  if (await change()) emit("close");
  else error.value = "Could not save the change. Please try again.";
  saving.value = false;
}
</script>

<template>
  <BaseDialog title="Edit food" :busy="saving" @close="emit('close')">
    <AmountForm
      :food="props.entry"
      :initial-amount="props.entry.amount"
      submit-label="Save"
      :disabled="saving"
      @submit="(amount: number) => save(() => updateAmount(props.entry.id, amount))"
    >
      <BaseButton
        class="flex-1 text-red-700 dark:text-red-300"
        :disabled="saving"
        @click="save(() => remove(props.entry.id))"
        >Remove</BaseButton
      >
    </AmountForm>
    <p v-if="error" class="mt-4 text-red-700 dark:text-red-300" role="alert">{{ error }}</p>
  </BaseDialog>
</template>
