'use client';

import { useEffect, useState } from 'react';
import { DailySetupForm } from '@components/DailySetup';
import { FoodSearch } from '@components/FoodSearch';
import { MealBlock } from '@components/MealBlock';
import {
  PlannerState,
  DailySetup,
  MealBlock as MealBlockType,
  FoodItem,
} from '../types';
import {
  createDailySetup,
  createDefaultMeals,
  recalcMealTargets,
  recalcFoodPortionsForMeal,
} from '@utils/calorieCalculator';

const STORAGE_KEY = 'smart-calorie-planner-state-v1';

export default function HomePage() {
  const [state, setState] = useState<PlannerState | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PlannerState;
        setState(parsed);
      } else {
        const defaultSetup = createDailySetup(2000, 500);
        const meals = createDefaultMeals(defaultSetup.targetCalories);
        setState({
          dailySetup: defaultSetup,
          meals,
          customFoods: [],
        });
      }
    } catch {
      const defaultSetup = createDailySetup(2000, 500);
      const meals = createDefaultMeals(defaultSetup.targetCalories);
      setState({
        dailySetup: defaultSetup,
        meals,
        customFoods: [],
      });
    }
  }, []);

  useEffect(() => {
    if (!state || typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const updateDailySetup = (setup: DailySetup) => {
    if (!state) return;
    const meals = recalcMealTargets(setup, state.meals);
    setState({ ...state, dailySetup: setup, meals });
  };

  const handleAddFoodToMeal = (mealId: string, food: FoodItem) => {
    if (!state || !state.dailySetup) return;
    const meals = state.meals.map((meal) => {
      if (meal.id !== mealId) return meal;
      const existingFoods = meal.foods.map((mf) => mf.food);
      const nextFoods = [...existingFoods, food];
      const updated = recalcFoodPortionsForMeal({
        ...meal,
        foods: nextFoods.map((f, idx) => ({
          id: `mf-${f.id}-${idx}`,
          food: f,
          calorieShare: 1 / nextFoods.length,
          recommendedGrams: 0,
        })),
      });
      return updated;
    });
    setState({
      ...state,
      meals: recalcMealTargets(state.dailySetup, meals),
    });
  };

  const handleRemoveFoodFromMeal = (
    mealId: string,
    mealFoodId: string,
  ) => {
    if (!state || !state.dailySetup) return;
    const meals = state.meals.map((meal) => {
      if (meal.id !== mealId) return meal;
      const nextFoods = meal.foods.filter(
        (f) => f.id !== mealFoodId,
      );
      const updated = recalcFoodPortionsForMeal({
        ...meal,
        foods: nextFoods,
      });
      return updated;
    });
    setState({
      ...state,
      meals: recalcMealTargets(state.dailySetup, meals),
    });
  };

  const handleAddCustomFood = (food: FoodItem) => {
    if (!state) return;
    setState({
      ...state,
      customFoods: [...state.customFoods, food],
    });
  };

  const handleAddMealBlock = () => {
    if (!state || !state.dailySetup) return;
    const id = `meal-${Date.now()}`;
    const newMeal: MealBlockType = {
      id,
      name: 'New meal',
      calorieShare: 0.1,
      targetCalories: Math.round(
        state.dailySetup.targetCalories * 0.1,
      ),
      foods: [],
    };
    const meals = [...state.meals, newMeal];
    const equalShare = 1 / meals.length;
    const redistributed = meals.map((m) => ({
      ...m,
      calorieShare: equalShare,
    }));
    const withTargets = recalcMealTargets(
      state.dailySetup,
      redistributed,
    );
    setState({ ...state, meals: withTargets });
  };

  const handleRenameMeal = (mealId: string, name: string) => {
    if (!state) return;
    setState({
      ...state,
      meals: state.meals.map((m) =>
        m.id === mealId ? { ...m, name } : m,
      ),
    });
  };

  const handleDeleteMeal = (mealId: string) => {
    if (!state || !state.dailySetup) return;
    const meals = state.meals.filter((m) => m.id !== mealId);
    if (meals.length === 0) {
      setState({ ...state, meals: [] });
      return;
    }
    const equalShare = 1 / meals.length;
    const redistributed = meals.map((m) => ({
      ...m,
      calorieShare: equalShare,
    }));
    const withTargets = recalcMealTargets(
      state.dailySetup,
      redistributed,
    );
    setState({ ...state, meals: withTargets });
  };

  const handleDragStart = (index: number) => {
    setDragIndex(index);
  };

  const handleDrop = (index: number) => {
    if (dragIndex === null || !state || !state.dailySetup) return;
    const meals = [...state.meals];
    const [moved] = meals.splice(dragIndex, 1);
    meals.splice(index, 0, moved);
    const equalShare = 1 / meals.length;
    const redistributed = meals.map((m) => ({
      ...m,
      calorieShare: equalShare,
    }));
    const withTargets = recalcMealTargets(
      state.dailySetup,
      redistributed,
    );
    setState({ ...state, meals: withTargets });
    setDragIndex(null);
  };

  if (!state) {
    return (
      <main className="pt-6">
        <p className="text-sm text-slate-300">
          Loading Smart Calorie Planner…
        </p>
      </main>
    );
  }

  const totalTarget = state.dailySetup?.targetCalories ?? 0;

  return (
    <main className="pt-2">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">
            Smart Calorie Planner
          </h1>
          <p className="text-xs text-slate-400">
            Indian meals • smart deficit • offline‑ready
          </p>
        </div>
        <div className="text-right text-xs">
          <div className="text-slate-400">
            Target
          </div>
          <div className="font-semibold text-primary">
            {totalTarget} kcal
          </div>
        </div>
      </header>

      <DailySetupForm
        value={state.dailySetup}
        onChange={updateDailySetup}
      />

      <FoodSearch
        onSelectFood={(food) => {
          if (!state?.meals[0]) return;
          handleAddFoodToMeal(state.meals[0].id, food);
        }}
        onAddCustomFood={handleAddCustomFood}
      />

      <section className="mt-2">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-base font-semibold">
            Meals
          </h2>
          <button
            onClick={handleAddMealBlock}
            className="text-xs bg-slate-100 text-black px-3 py-1.5 rounded-full font-semibold"
          >
            + Add meal block
          </button>
        </div>

        {state.meals.map((meal, idx) => (
          <MealBlock
            key={meal.id}
            meal={meal}
            index={idx}
            onRename={(name) =>
              handleRenameMeal(meal.id, name)
            }
            onAddFood={handleAddFoodToMeal}
            onRemoveFood={handleRemoveFoodFromMeal}
            onDragStart={handleDragStart}
            onDrop={handleDrop}
            onDeleteMeal={handleDeleteMeal}
          />
        ))}
      </section>
    </main>
  );
}

