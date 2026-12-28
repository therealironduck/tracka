<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from "vue";

import type { Food } from "./composables/useFoodLog";

import BaseButton from "./BaseButton.vue";
import { useNutrition } from "./composables/useNutrition";

const props = defineProps<{
  food: Food;
  initialAmount: number;
  submitLabel: string;
  disabled: boolean;
}>();
const emit = defineEmits<{ submit: [amount: number] }>();

const { format, nutrientIn } = useNutrition();

// An empty input gives an empty string.
const amount = ref<number | "">(props.initialAmount);

// `autofocus` only works while a dialog opens, not if the form shows up in an open one.
const input = useTemplateRef<HTMLInputElement>("input");
onMounted(() => input.value?.focus());

const nutrients = computed(() => {
  const value = amount.value || 0;
  return [
    { label: "Calories", value: format(nutrientIn(props.food, "kcal_100g", value), "kcal") },
    { label: "Carbs", value: format(nutrientIn(props.food, "carbs_100g", value), "g") },
    { label: "Protein", value: format(nutrientIn(props.food, "protein_100g", value), "g") },
    { label: "Fat", value: format(nutrientIn(props.food, "fat_100g", value), "g") },
  ];
});

function submit() {
  if (amount.value) emit("submit", amount.value);
}

function select(event: FocusEvent) {
  (event.target as HTMLInputElement).select();
}
</script>

<template>
  <form @submit.prevent="submit">
    <h3 class="font-medium wrap-anywhere">{{ food.product_name }}</h3>
    <p v-if="food.brand" class="text-sm wrap-anywhere text-stone-600 dark:text-stone-400">
      {{ food.brand }}
    </p>

    <label class="mt-6 block font-medium" for="amount">Quantity ({{ food.unit ?? "g/ml" }})</label>
    <!-- The limits match the check in the database. -->
    <input
      id="amount"
      ref="input"
      v-model="amount"
      type="number"
      inputmode="decimal"
      enterkeyhint="done"
      min="0.1"
      max="10000"
      step="0.1"
      required
      autofocus
      class="mt-2 min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:border-stone-700 dark:bg-stone-900"
      @focus="select"
    />

    <dl class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div
        v-for="nutrient in nutrients"
        :key="nutrient.label"
        class="rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900"
      >
        <dt class="text-sm text-stone-600 dark:text-stone-400">{{ nutrient.label }}</dt>
        <dd class="font-medium">{{ nutrient.value }}</dd>
      </div>
    </dl>

    <div class="mt-6 flex gap-3">
      <slot />
      <BaseButton type="submit" class="flex-1" :disabled="disabled">{{ submitLabel }}</BaseButton>
    </div>
  </form>
</template>
