'use client';

import { useEffect, useState } from 'react';
import { DailySetup } from '../types';
import { createDailySetup } from '@utils/calorieCalculator';

type Props = {
  value: DailySetup | null;
  onChange: (setup: DailySetup) => void;
};

export function DailySetupForm({ value, onChange }: Props) {
  const [maintenance, setMaintenance] = useState(
    value?.maintenanceCalories?.toString() ?? '',
  );
  const [deficit, setDeficit] = useState(
    value?.deficit?.toString() ?? '500',
  );

  useEffect(() => {
    if (value) {
      setMaintenance(value.maintenanceCalories.toString());
      setDeficit(value.deficit.toString());
    }
  }, [value]);

  const handleApply = () => {
    const m = Number(maintenance);
    const d = Number(deficit);
    if (!m || m <= 0) return;
    const setup = createDailySetup(m, d || 0);
    onChange(setup);
  };

  const target =
    value?.targetCalories ??
    (maintenance && deficit
      ? Number(maintenance) - Number(deficit)
      : undefined);

  return (
    <section className="bg-card border border-slate-800 rounded-2xl p-4 mb-4 shadow-md">
      <h2 className="text-lg font-semibold mb-3">
        Daily setup
      </h2>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-slate-400">
            Maintenance (kcal)
          </label>
          <input
            type="number"
            value={maintenance}
            onChange={(e) => setMaintenance(e.target.value)}
            className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="e.g. 2500"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-slate-400">
            Deficit (kcal)
          </label>
          <input
            type="number"
            value={deficit}
            onChange={(e) => setDeficit(e.target.value)}
            className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="e.g. 500"
          />
        </div>
      </div>
      <div className="flex items-center justify-between text-sm mb-3">
        <span className="text-slate-400">
          Daily target
        </span>
        <span className="font-semibold text-primary">
          {target && target > 0 ? `${target} kcal` : '—'}
        </span>
      </div>
      <button
        onClick={handleApply}
        className="w-full bg-primary hover:bg-primary-dark text-black font-semibold rounded-lg py-2 text-sm transition"
      >
        Save daily target
      </button>
    </section>
  );
}

