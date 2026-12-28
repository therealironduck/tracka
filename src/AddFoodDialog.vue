<script setup lang="ts">
import { nextTick, ref, shallowRef, useTemplateRef } from "vue";

import type { Food, Meal } from "./composables/useFoodLog";
import type { Product } from "./composables/useProductSearch";

import AmountForm from "./AmountForm.vue";
import BaseButton from "./BaseButton.vue";
import BaseDialog from "./BaseDialog.vue";
import { useDay } from "./composables/useDay";
import { useFoodLog } from "./composables/useFoodLog";
import { useNutrition } from "./composables/useNutrition";
import { useProductSearch } from "./composables/useProductSearch";

const props = defineProps<{ meal: Meal; title: string }>();
const emit = defineEmits<{ close: [] }>();

const { products, loading, error: searchError, search } = useProductSearch();
const { add } = useFoodLog();
const { day } = useDay();
const { format } = useNutrition();

// The selected day can move on at midnight while the dialog is open.
const openedOn = day.value;
// Each dialog adds one entry, however often saving is tried.
const clientId = crypto.randomUUID();

const query = ref("");
const queryInput = useTemplateRef<HTMLInputElement>("queryInput");
const food = shallowRef<Food | null>(null);
const saving = ref(false);
const saveError = ref("");

function choose(product: Product) {
  saveError.value = "";
  food.value = {
    product_code: product.code,
    product_name: product.product_name,
    brand: product.brands_en,
    unit: product.unit,
    kcal_100g: product["energy-kcal_100g"],
    carbs_100g: product.carbohydrates_100g,
    protein_100g: product.proteins_100g,
    fat_100g: product.fat_100g,
  };
}

async function goBack() {
  food.value = null;
  await nextTick();
  queryInput.value?.focus();
}

async function save(amount: number) {
  if (saving.value || !food.value) return;
  saving.value = true;
  saveError.value = "";
  if (await add(clientId, openedOn, props.meal, food.value, amount)) emit("close");
  else saveError.value = "Could not add the food. Please try again.";
  saving.value = false;
}
</script>

<template>
  <BaseDialog :title="title" :busy="saving" @close="emit('close')">
    <template v-if="food">
      <AmountForm
        :food="food"
        :initial-amount="100"
        submit-label="Add"
        :disabled="saving"
        @submit="save"
      >
        <BaseButton class="flex-1" :disabled="saving" @click="goBack">Back</BaseButton>
      </AmountForm>
      <p v-if="saveError" class="mt-4 text-red-700 dark:text-red-300" role="alert">
        {{ saveError }}
      </p>
    </template>

    <!-- Only hidden, so that going back keeps the results. -->
    <div v-show="!food">
      <form class="flex gap-3" role="search" @submit.prevent="search(query)">
        <input
          ref="queryInput"
          v-model="query"
          type="search"
          enterkeyhint="search"
          autocomplete="off"
          required
          autofocus
          aria-label="Name, brand or barcode"
          placeholder="Name, brand or barcode"
          class="min-h-12 min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-4 placeholder:text-stone-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:border-stone-700 dark:bg-stone-900 dark:placeholder:text-stone-400"
        />
        <BaseButton type="submit" :disabled="loading">Search</BaseButton>
      </form>

      <p v-if="searchError" class="mt-6 text-red-700 dark:text-red-300" role="alert">
        {{ searchError }}
      </p>
      <!-- Always rendered, because screen readers only announce changes inside an existing region. -->
      <p role="status" class="mt-6 text-stone-600 empty:hidden dark:text-stone-400">
        <template v-if="loading">Searching…</template>
        <template v-else-if="products?.length === 0">No products found.</template>
      </p>

      <ul v-if="products?.length" class="mt-6 flex flex-col gap-3">
        <li v-for="product in products" :key="product.code">
          <button
            type="button"
            class="flex w-full cursor-pointer items-start justify-between gap-4 rounded-xl border border-stone-200 bg-white p-4 text-left hover:border-amber-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-amber-600"
            @click="choose(product)"
          >
            <span class="min-w-0">
              <span class="block font-medium wrap-anywhere">{{ product.product_name }}</span>
              <span class="block text-sm wrap-anywhere text-stone-600 dark:text-stone-400">
                {{ [product.brands_en, product.quantity].filter(Boolean).join(" · ") }}
              </span>
            </span>
            <span class="shrink-0 text-right">
              <span class="block font-medium">{{
                format(product["energy-kcal_100g"], "kcal")
              }}</span>
              <span class="block text-sm text-stone-600 dark:text-stone-400"
                >per 100 {{ product.unit ?? "g/ml" }}</span
              >
            </span>
          </button>
        </li>
      </ul>
    </div>
  </BaseDialog>
</template>
