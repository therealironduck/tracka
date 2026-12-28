import { readonly, ref, shallowReadonly, shallowRef } from "vue";

import { supabase } from "../supabase";

// Longer than the timeout in the Edge Function, so that its answer still arrives.
const TIMEOUT = 15_000;

/** The fields the app uses. docs/search-api.md lists all of them. */
export interface Product {
  code: string;
  product_name: string;
  quantity: string | null;
  brands_en: string | null;
  /** What the values per 100 refer to. `null` if unknown. */
  unit: "g" | "ml" | null;
  "energy-kcal_100g": number | null;
  fat_100g: number | null;
  proteins_100g: number | null;
  carbohydrates_100g: number | null;
}

export function useProductSearch() {
  /** `null` until a search has succeeded. */
  const products = shallowRef<Product[] | null>(null);
  const loading = ref(false);
  const error = ref("");

  async function search(query: string) {
    if (loading.value || !query.trim()) return;

    loading.value = true;
    error.value = "";
    products.value = null;
    const { data, error: searchError } = await supabase.functions.invoke<{ products: Product[] }>(
      "search-products",
      { body: { query }, timeout: TIMEOUT },
    );
    if (searchError || !data) {
      console.error(searchError);
      error.value = "Search failed. Please try again.";
    } else {
      products.value = data.products;
    }
    loading.value = false;
  }

  return {
    products: shallowReadonly(products),
    loading: readonly(loading),
    error: readonly(error),
    search,
  };
}
