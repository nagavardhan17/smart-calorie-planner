export type DailySetup = {
  maintenanceCalories: number;
  deficit: number;
  targetCalories: number;
};

export type FoodSource = 'default' | 'api' | 'custom';

export type FoodItem = {
  id: string;
  name: string;
  caloriesPer100g: number;
  defaultServingLabel?: string;
  source: FoodSource;
};

export type MealFood = {
  id: string;
  food: FoodItem;
  calorieShare: number; // 0–1 fraction of meal calories for this food
  recommendedGrams: number;
};

export type MealBlock = {
  id: string;
  name: string;
  calorieShare: number; // 0–1 fraction of daily calories
  targetCalories: number;
  foods: MealFood[];
};

export type PlannerState = {
  dailySetup: DailySetup | null;
  meals: MealBlock[];
  customFoods: FoodItem[];
};

export type ApiFoodResult = {
  id: string;
  name: string;
  caloriesPer100g: number;
  servingLabel?: string;
  source: 'usda' | 'openfoodfacts';
};

