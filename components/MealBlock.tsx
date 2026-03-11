'use client';

import { MealBlock as MealBlockType, FoodItem } from '../types';
import { FoodItemRow } from './FoodItem';

type Props = {
  meal: MealBlockType;
  index: number;
  onRename: (name: string) => void;
  onAddFood: (mealId: string, food: FoodItem) => void;
  onRemoveFood: (mealId: string, foodId: string) => void;
  onDragStart: (index: number) => void;
  onDrop: (index: number) => void;
  onDeleteMeal: (mealId: string) => void;
};

export function MealBlock({
  meal,
  index,
  onRename,
  onAddFood,
  onRemoveFood,
  onDragStart,
  onDrop,
  onDeleteMeal,
}: Props) {
  const handleDropFood = (ev: React.DragEvent<HTMLDivElement>) => {
    const payload = ev.dataTransfer.getData('application/json');
    if (!payload) return;
    try {
      const parsed = JSON.parse(payload) as FoodItem;
      onAddFood(meal.id, parsed);
    } catch {
      // ignore bad payload
    }
  };

  return (
    <article
      className="bg-card border border-slate-800 rounded-2xl p-4 shadow-md mb-3"
      draggable
      onDragStart={() => onDragStart(index)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={() => onDrop(index)}
    >
      <div className="flex items-center justify-between mb-2 gap-2">
        <input
          type="text"
          value={meal.name}
          onChange={(e) => onRename(e.target.value)}
          className="flex-1 bg-transparent border-none text-base font-semibold focus:outline-none focus:ring-0"
        />
        <span className="text-xs text-slate-400">
          {meal.targetCalories} kcal
        </span>
      </div>

      <div
        className="space-y-2 rounded-xl bg-slate-900/60 p-3 border border-dashed border-slate-700"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDropFood}
      >
        {meal.foods.length === 0 && (
          <p className="text-xs text-slate-500">
            Drag a food from search, or add manually.
          </p>
        )}
        {meal.foods.map((f) => (
          <FoodItemRow
            key={f.id}
            item={f}
            onRemove={() => onRemoveFood(meal.id, f.id)}
          />
        ))}
      </div>

      <div className="mt-3 flex justify-between items-center text-xs text-slate-500">
        <p className="text-[11px]">
          Drop foods here to auto‑recalculate portions.
        </p>
        <button
          onClick={() => onDeleteMeal(meal.id)}
          className="text-red-400 hover:text-red-300"
        >
          Delete
        </button>
      </div>
    </article>
  );
}

