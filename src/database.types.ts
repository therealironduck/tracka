// Generated from the Supabase project, reduced to the parts the app uses. Regenerate after every migration.

type Meal = "breakfast" | "lunch" | "dinner" | "snack";

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.2";
  };
  public: {
    Tables: {
      food_entries: {
        Row: {
          amount: number;
          brand: string | null;
          carbs_100g: number | null;
          client_id: string;
          created_at: string;
          day: string;
          fat_100g: number | null;
          id: number;
          kcal_100g: number | null;
          meal: Meal;
          product_code: string;
          product_name: string;
          protein_100g: number | null;
          unit: string | null;
          user_id: string;
        };
        Insert: {
          amount: number;
          brand?: string | null;
          carbs_100g?: number | null;
          client_id?: string;
          created_at?: string;
          day: string;
          fat_100g?: number | null;
          id?: never;
          kcal_100g?: number | null;
          meal: Meal;
          product_code: string;
          product_name: string;
          protein_100g?: number | null;
          unit?: string | null;
          user_id?: string;
        };
        Update: {
          amount?: number;
          brand?: string | null;
          carbs_100g?: number | null;
          client_id?: string;
          created_at?: string;
          day?: string;
          fat_100g?: number | null;
          id?: never;
          kcal_100g?: number | null;
          meal?: Meal;
          product_code?: string;
          product_name?: string;
          protein_100g?: number | null;
          unit?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: {
      meal: Meal;
    };
    CompositeTypes: Record<never, never>;
  };
};
