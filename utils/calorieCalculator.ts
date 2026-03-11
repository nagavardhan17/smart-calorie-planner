import { DailySetup, MealBlock, MealFood, FoodItem } from '../types';

export const DEFAULT_MEAL_DISTRIBUTION: { name: string; share: number }[] = [
  { name: 'Breakfast', share: 0.25 },
  { name: 'Lunch', share: 0.35 },
  { name: 'Snack', share: 0.1 },
  { name: 'Dinner', share: 0.25 },
  { name: 'Drink', share: 0.05 },
];

export function createDailySetup(
  maintenanceCalories: number,
  deficit: number,
): DailySetup {
  const targetCalories = Math.max(0, maintenanceCalories - deficit);
  return { maintenanceCalories, deficit, targetCalories };
}

export function createDefaultMeals(targetCalories: number): MealBlock[] {
  const baseMeals = DEFAULT_MEAL_DISTRIBUTION;

  const defaultFoodsByMeal: Record<string, string[]> = {
    Breakfast: ['Dosa'],
    Lunch: ['Rice', 'Dal'],
    Snack: ['Fruit'],
    Dinner: ['Rice', 'Curry'],
    Drink: ['Buttermilk'],
  };

  return baseMeals.map((m, index) => {
    const mealCalories = Math.round(targetCalories * m.share);
    const defaultFoodNames = defaultFoodsByMeal[m.name] ?? [];

    const foods: MealFood[] = defaultFoodNames.map((name, i) => {
      const caloriesPer100g =
        name === 'Dosa'
          ? 120
          : name === 'Rice'
          ? 130
          : name === 'Dal'
          ? 116
          : name === 'Fruit'
          ? 60
          : name === 'Curry'
          ? 150
          : name === 'Buttermilk'
          ? 40
          : 100;

      const food: FoodItem = {
        id: `default-${m.name.toLowerCase()}-${i}`,
        name,
        caloriesPer100g,
        defaultServingLabel: 'per 100g',
        source: 'default',
      };

      const calorieShare =
        defaultFoodNames.length === 1 ? 1 : i === 0 ? 0.6 : i === 1 ? 0.4 : 1 / defaultFoodNames.length;

      const recommendedGrams = calculateGramsForFood(
        mealCalories,
        calorieShare,
        caloriesPer100g,
      );

      return {
        id: `${food.id}-mf`,
        food,
        calorieShare,
        recommendedGrams,
      };
    });

    const totalRecommendedCalories = foods.reduce(
      (sum, f) =>
        sum + (f.recommendedGrams / 100) * (f.food.caloriesPer100g ?? 0),
      0,
    );

    return {
      id: `meal-${index}`,
      name: m.name,
      calorieShare: m.share,
      targetCalories: mealCalories,
      foods,
    };
  });
}

export function recalcMealTargets(
  dailySetup: DailySetup | null,
  meals: MealBlock[],
): MealBlock[] {
  if (!dailySetup) return meals;
  return meals.map((meal) => {
    const targetCalories = Math.round(
      dailySetup.targetCalories * meal.calorieShare,
    );
    return recalcFoodPortionsForMeal({ ...meal, targetCalories });
  });
}

export function recalcFoodPortionsForMeal(meal: MealBlock): MealBlock {
  if (meal.foods.length === 0) {
    return { ...meal, foods: [] };
  }

  const foodsWithShares = distributeCaloriesAcrossFoods(
    meal.foods.map((mf) => mf.food),
  );

  const foods: MealFood[] = foodsWithShares.map((entry) => {
    const caloriesPer100g = entry.food.caloriesPer100g || 0;
    const grams = calculateGramsForFood(
      meal.targetCalories,
      entry.calorieShare,
      caloriesPer100g,
    );

    return {
      id: entry.id,
      food: entry.food,
      calorieShare: entry.calorieShare,
      recommendedGrams: grams,
    };
  });

  return { ...meal, foods };
}

export function calculateGramsForFood(
  mealCalories: number,
  calorieShare: number,
  caloriesPer100g: number,
): number {
  if (!caloriesPer100g || mealCalories <= 0 || calorieShare <= 0) return 0;
  const caloriesForFood = mealCalories * calorieShare;
  const grams = (caloriesForFood / caloriesPer100g) * 100;
  return Math.round(grams / 5) * 5;
}

export function distributeCaloriesAcrossFoods(
  foods: FoodItem[],
): Array<{ id: string; food: FoodItem; calorieShare: number }> {
  if (foods.length === 0) return [];
  if (foods.length === 1) {
    return [{ id: `mf-${foods[0].id}`, food: foods[0], calorieShare: 1 }];
  }
  if (foods.length === 2) {
    return [
      { id: `mf-${foods[0].id}`, food: foods[0], calorieShare: 0.6 },
      { id: `mf-${foods[1].id}`, food: foods[1], calorieShare: 0.4 },
    ];
  }

  const equalShare = 1 / foods.length;
  return foods.map((food) => ({
    id: `mf-${food.id}`,
    food,
    calorieShare: equalShare,
  }));
}

