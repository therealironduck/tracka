import type { Food } from "./useFoodLog";

type Nutrient = "kcal_100g" | "carbs_100g" | "protein_100g" | "fat_100g";

const numberFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });
const kcalFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });

function format(value: number | null, unit: string) {
  if (value === null) return `– ${unit}`;
  return `${(unit === "kcal" ? kcalFormat : numberFormat).format(value)} ${unit}`;
}

/** How much of a nutrient the given amount contains. `null` if unknown. */
function nutrientIn(food: Food, nutrient: Nutrient, amount: number) {
  const per100 = food[nutrient];
  return per100 === null ? null : (per100 * amount) / 100;
}

/** Leaves out unknown values. */
function sum(entries: readonly (Food & { amount: number })[], nutrient: Nutrient) {
  return entries.reduce(
    (total, entry) => total + (nutrientIn(entry, nutrient, entry.amount) ?? 0),
    0,
  );
}

export function useNutrition() {
  return { format, nutrientIn, sum };
}
