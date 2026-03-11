import { MealFood } from '../types';

type Props = {
  item: MealFood;
  onRemove: () => void;
};

export function FoodItemRow({ item, onRemove }: Props) {
  const caloriesPer100g = item.food.caloriesPer100g;
  const grams = item.recommendedGrams;
  const calories = Math.round(
    (grams / 100) * caloriesPer100g,
  );

  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <div className="flex-1">
        <div className="font-medium">
          {item.food.name}
        </div>
        <div className="text-xs text-slate-400">
          {grams > 0
            ? `${grams} g • ~${calories} kcal`
            : `${caloriesPer100g} kcal / 100g`}
        </div>
      </div>
      <button
        onClick={onRemove}
        className="text-xs text-red-400 px-2 py-1 rounded-lg hover:bg-red-900/40"
      >
        Remove
      </button>
    </div>
  );
}

