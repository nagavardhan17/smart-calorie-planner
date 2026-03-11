'use client';

import { useEffect, useState } from 'react';
import { searchFoods } from '@services/foodApi';
import { ApiFoodResult, FoodItem } from '../types';

type Props = {
  onSelectFood: (food: FoodItem) => void;
  onAddCustomFood: (food: FoodItem) => void;
};

export function FoodSearch({ onSelectFood, onAddCustomFood }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ApiFoodResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    const id = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const foods = await searchFoods(query.trim(), controller.signal);
        setResults(foods);
      } catch (e) {
        setError('Could not fetch foods. Try again.');
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => {
      clearTimeout(id);
      controller.abort();
    };
  }, [query]);

  const handlePick = (r: ApiFoodResult) => {
    const food: FoodItem = {
      id: r.id,
      name: r.name,
      caloriesPer100g: r.caloriesPer100g,
      defaultServingLabel: r.servingLabel,
      source: 'api',
    };
    onSelectFood(food);
  };

  const [customName, setCustomName] = useState('');
  const [customCalories, setCustomCalories] = useState('');

  const handleAddCustom = () => {
    if (!customName.trim() || !customCalories) return;
    const food: FoodItem = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      caloriesPer100g: Number(customCalories),
      defaultServingLabel: 'per 100g',
      source: 'custom',
    };
    onAddCustomFood(food);
    setCustomName('');
    setCustomCalories('');
  };

  return (
    <section className="bg-card border border-slate-800 rounded-2xl p-4 my-4">
      <h2 className="text-lg font-semibold mb-3">
        Add foods
      </h2>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary mb-2"
        placeholder="Search packaged foods (OpenFoodFacts)"
      />
      {loading && (
        <p className="text-xs text-slate-400 mb-1">
          Searching…
        </p>
      )}
      {error && (
        <p className="text-xs text-red-400 mb-1">
          {error}
        </p>
      )}
      {results.length > 0 && (
        <div className="max-h-40 overflow-y-auto space-y-1 mb-3">
          {results.map((r) => (
            <button
              key={r.id}
              onClick={() => handlePick(r)}
              className="w-full text-left text-xs bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg px-3 py-2"
            >
              <div className="font-medium text-sm">
                {r.name}
              </div>
              <div className="text-[11px] text-slate-400">
                {r.caloriesPer100g} kcal / 100g •{' '}
                OpenFoodFacts
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="mt-2 border-t border-slate-800 pt-3">
        <p className="text-xs text-slate-400 mb-2">
          Or add a custom food
        </p>
        <div className="flex flex-col gap-2">
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="e.g. Bingo Chips"
          />
          <div className="flex gap-2">
            <input
              type="number"
              value={customCalories}
              onChange={(e) => setCustomCalories(e.target.value)}
              className="flex-1 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="kcal / 100g"
            />
            <button
              onClick={handleAddCustom}
              className="px-3 py-2 rounded-lg bg-slate-100 text-black text-xs font-semibold"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

