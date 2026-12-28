import { readonly, ref, shallowReadonly, shallowRef, watch } from "vue";

import type { Database } from "../database.types";

import { supabase } from "../supabase";
import { useAuth } from "./useAuth";
import { useDay } from "./useDay";

export type Meal = Database["public"]["Enums"]["meal"];
export type FoodEntry = Database["public"]["Tables"]["food_entries"]["Row"];

/** The copy of a product that is stored with each entry. */
export type Food = Pick<
  FoodEntry,
  | "product_code"
  | "product_name"
  | "brand"
  | "unit"
  | "kcal_100g"
  | "carbs_100g"
  | "protein_100g"
  | "fat_100g"
>;

// The dialogs stay open until a change is saved or has failed.
const SAVE_TIMEOUT = 15_000;

const { user } = useAuth();
const { day } = useDay();

// Outside the composable, so that all components share the same state.
/** The entries of the selected day. `null` until they have been loaded. */
const entries = shallowRef<FoodEntry[] | null>(null);
const error = ref("");

let lastLoad = 0;

async function load() {
  // Only the latest request counts, for example after switching days quickly.
  const id = ++lastLoad;
  error.value = "";
  if (!user.value) return;

  const { data, error: loadError } = await supabase
    .from("food_entries")
    .select()
    .eq("day", day.value)
    .order("id");
  if (id !== lastLoad) return;
  if (loadError) {
    console.error(loadError);
    error.value = "Could not load your food.";
  } else {
    entries.value = data;
  }
}

watch(
  [() => user.value?.id, day],
  () => {
    entries.value = null;
    void load();
  },
  { immediate: true },
);

// Picks up changes from other devices.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") void load();
});

/** Reloads the day after a change. Returns whether the change was saved. */
function finish(saveError: unknown) {
  if (saveError) {
    console.error(saveError);
    return false;
  }
  void load();
  return true;
}

/**
 * Returns false if that didn't work. The entry may have been saved anyway, if only the response got
 * lost. Trying again with the same `clientId` then updates it instead of adding a second one.
 */
async function add(clientId: string, entryDay: string, meal: Meal, food: Food, amount: number) {
  const { error: addError } = await supabase
    .from("food_entries")
    .upsert(
      { ...food, client_id: clientId, meal, amount, day: entryDay },
      { onConflict: "client_id" },
    )
    .abortSignal(AbortSignal.timeout(SAVE_TIMEOUT));
  return finish(addError);
}

/** Returns false if that didn't work. */
async function updateAmount(id: number, amount: number) {
  const { error: updateError } = await supabase
    .from("food_entries")
    .update({ amount })
    .eq("id", id)
    .abortSignal(AbortSignal.timeout(SAVE_TIMEOUT));
  return finish(updateError);
}

/** Returns false if that didn't work. */
async function remove(id: number) {
  const { error: removeError } = await supabase
    .from("food_entries")
    .delete()
    .eq("id", id)
    .abortSignal(AbortSignal.timeout(SAVE_TIMEOUT));
  return finish(removeError);
}

export function useFoodLog() {
  return {
    entries: shallowReadonly(entries),
    error: readonly(error),
    load,
    add,
    updateAmount,
    remove,
  };
}
