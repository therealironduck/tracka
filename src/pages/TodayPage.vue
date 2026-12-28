<script setup lang="ts">
import { computed, shallowRef } from "vue";

import type { FoodEntry, Meal } from "../composables/useFoodLog";

import AddFoodDialog from "../AddFoodDialog.vue";
import BaseButton from "../BaseButton.vue";
import { useDay } from "../composables/useDay";
import { useFoodLog } from "../composables/useFoodLog";
import { useNutrition } from "../composables/useNutrition";
import EditFoodDialog from "../EditFoodDialog.vue";

const MEALS: { id: Meal; label: string }[] = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snack", label: "Snacks" },
];

const { day, today, date, label, moveDay, goToToday } = useDay();
const { entries, error, load } = useFoodLog();
const { format, nutrientIn, sum } = useNutrition();

const addingTo = shallowRef<(typeof MEALS)[number] | null>(null);
const editing = shallowRef<FoodEntry | null>(null);

const meals = computed(() =>
  MEALS.map((meal) => {
    const mealEntries = entries.value?.filter((entry) => entry.meal === meal.id) ?? [];
    return { meal, entries: mealEntries, kcal: sum(mealEntries, "kcal_100g") };
  }),
);

const totals = computed(() => {
  const all = entries.value ?? [];
  return [
    { label: "Calories", value: format(sum(all, "kcal_100g"), "kcal") },
    { label: "Carbs", value: format(sum(all, "carbs_100g"), "g") },
    { label: "Protein", value: format(sum(all, "protein_100g"), "g") },
    { label: "Fat", value: format(sum(all, "fat_100g"), "g") },
  ];
});
</script>

<template>
  <header class="flex items-center justify-between gap-2">
    <button
      type="button"
      aria-label="Previous day"
      class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-stone-600 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-amber-600 dark:text-stone-400 dark:hover:text-stone-100"
      @click="moveDay(-1)"
    >
      <svg
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M15 5l-7 7l7 7" />
      </svg>
    </button>
    <div class="text-center">
      <h1 class="text-2xl font-bold" aria-live="polite">{{ label }}</h1>
      <!-- Keeps its height, so that the page doesn't jump between days. -->
      <p class="min-h-6 text-stone-600 dark:text-stone-400">
        <template v-if="label !== date">{{ date }}</template>
        <button
          v-else-if="day !== today"
          type="button"
          class="cursor-pointer font-medium text-amber-700 underline focus-visible:outline-2 focus-visible:outline-amber-600 dark:text-amber-400"
          @click="goToToday"
        >
          Back to today
        </button>
      </p>
    </div>
    <button
      type="button"
      aria-label="Next day"
      class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-stone-600 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-amber-600 dark:text-stone-400 dark:hover:text-stone-100"
      @click="moveDay(1)"
    >
      <svg
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M9 5l7 7l-7 7" />
      </svg>
    </button>
  </header>

  <div v-if="error" class="mt-6 flex items-center justify-between gap-4">
    <p class="text-red-700 dark:text-red-300" role="alert">{{ error }}</p>
    <BaseButton @click="load">Try again</BaseButton>
  </div>

  <template v-if="entries">
    <dl
      class="mt-6 grid grid-cols-4 gap-2 rounded-xl border border-stone-200 bg-white p-4 text-center dark:border-stone-800 dark:bg-stone-900"
    >
      <div v-for="total in totals" :key="total.label">
        <dt class="text-sm text-stone-600 dark:text-stone-400">{{ total.label }}</dt>
        <dd class="font-medium">{{ total.value }}</dd>
      </div>
    </dl>

    <section
      v-for="{ meal, entries: mealEntries, kcal } in meals"
      :key="meal.id"
      :aria-labelledby="`meal-${meal.id}`"
      class="mt-4 rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900"
    >
      <div class="flex items-center gap-4 py-2 pr-2 pl-4">
        <h2 :id="`meal-${meal.id}`" class="flex-1 font-medium">{{ meal.label }}</h2>
        <p v-if="mealEntries.length" class="text-stone-600 dark:text-stone-400">
          {{ format(kcal, "kcal") }}
        </p>
        <button
          type="button"
          :aria-label="`Add to ${meal.label}`"
          class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-amber-600 dark:bg-amber-950 dark:text-amber-400 dark:hover:bg-amber-900"
          @click="addingTo = meal"
        >
          <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
      <ul
        v-if="mealEntries.length"
        class="divide-y divide-stone-200 border-t border-stone-200 dark:divide-stone-800 dark:border-stone-800"
      >
        <li v-for="entry in mealEntries" :key="entry.id">
          <button
            type="button"
            class="flex w-full cursor-pointer items-start justify-between gap-4 px-4 py-3 text-left hover:text-amber-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-600 dark:hover:text-amber-400"
            @click="editing = entry"
          >
            <span class="min-w-0">
              <span class="block wrap-anywhere">{{ entry.product_name }}</span>
              <span class="block text-sm wrap-anywhere text-stone-600 dark:text-stone-400">
                {{
                  [entry.brand, format(entry.amount, entry.unit ?? "g/ml")]
                    .filter(Boolean)
                    .join(" · ")
                }}
              </span>
            </span>
            <span class="shrink-0">{{
              format(nutrientIn(entry, "kcal_100g", entry.amount), "kcal")
            }}</span>
          </button>
        </li>
      </ul>
    </section>
  </template>
  <p v-else-if="!error" role="status" class="mt-6 text-stone-600 dark:text-stone-400">Loading…</p>

  <AddFoodDialog
    v-if="addingTo"
    :meal="addingTo.id"
    :title="`Add to ${addingTo.label}`"
    @close="addingTo = null"
  />
  <EditFoodDialog v-if="editing" :entry="editing" @close="editing = null" />
</template>
