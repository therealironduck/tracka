<script setup lang="ts">
import { ref } from "vue";

import BaseButton from "../BaseButton.vue";
import { useProductSearch } from "../composables/useProductSearch";

const { products, loading, error, search } = useProductSearch();

const query = ref("");

const numberFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });

function format(value: number | null, unit: string) {
  return value === null ? "–" : `${numberFormat.format(value)} ${unit}`;
}
</script>

<template>
  <h1 class="text-2xl font-bold">Search</h1>
  <form class="mt-6 flex gap-3" role="search" @submit.prevent="search(query)">
    <input
      v-model="query"
      type="search"
      enterkeyhint="search"
      autocomplete="off"
      required
      aria-label="Name, brand or barcode"
      placeholder="Name, brand or barcode"
      class="min-h-12 min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-4 placeholder:text-stone-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:border-stone-700 dark:bg-stone-900 dark:placeholder:text-stone-400"
    />
    <BaseButton type="submit" :disabled="loading">Search</BaseButton>
  </form>

  <p v-if="error" class="mt-6 text-red-700 dark:text-red-300" role="alert">{{ error }}</p>
  <!-- Always rendered, because screen readers only announce changes inside an existing region. -->
  <p role="status" class="mt-6 text-stone-600 empty:hidden dark:text-stone-400">
    <template v-if="loading">Searching…</template>
    <template v-else-if="products?.length === 0">No products found.</template>
  </p>

  <ul v-if="products?.length" class="mt-6 flex flex-col gap-3">
    <li
      v-for="product in products"
      :key="product.code"
      class="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900"
    >
      <div class="flex items-start justify-between gap-4">
        <div class="min-w-0">
          <h2 class="font-medium wrap-anywhere">{{ product.product_name }}</h2>
          <p class="text-sm wrap-anywhere text-stone-600 dark:text-stone-400">
            {{ [product.brands_en, product.quantity].filter(Boolean).join(" · ") }}
          </p>
        </div>
        <p class="shrink-0 text-right">
          <span class="font-medium">{{ format(product["energy-kcal_100g"], "kcal") }}</span>
          <span class="block text-sm text-stone-600 dark:text-stone-400"
            >per 100 {{ product.unit ?? "g/ml" }}</span
          >
        </p>
      </div>
      <dl class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-stone-600 dark:text-stone-400">
        <div class="flex gap-1">
          <dt>Carbs</dt>
          <dd>{{ format(product.carbohydrates_100g, "g") }}</dd>
        </div>
        <div class="flex gap-1">
          <dt>Protein</dt>
          <dd>{{ format(product.proteins_100g, "g") }}</dd>
        </div>
        <div class="flex gap-1">
          <dt>Fat</dt>
          <dd>{{ format(product.fat_100g, "g") }}</dd>
        </div>
      </dl>
    </li>
  </ul>
</template>
