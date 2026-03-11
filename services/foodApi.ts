import { ApiFoodResult } from '../types';

export async function searchOpenFoodFacts(
  query: string,
  signal?: AbortSignal,
): Promise<ApiFoodResult[]> {
  if (!query.trim()) return [];

  const url = new URL(
    'https://world.openfoodfacts.org/cgi/search.pl',
  );
  url.searchParams.set('search_terms', query);
  url.searchParams.set('search_simple', '1');
  url.searchParams.set('action', 'process');
  url.searchParams.set('json', '1');
  url.searchParams.set('page_size', '10');

  const res = await fetch(url.toString(), { signal });
  if (!res.ok) return [];

  const data = await res.json();
  const products = Array.isArray(data.products) ? data.products : [];

  return products
    .map((p: any): ApiFoodResult | null => {
      const calories = p.nutriments?.['energy-kcal_100g'];
      if (!calories) return null;

      return {
        id: `off-${p.id ?? p.code ?? p._id}`,
        name: p.product_name || 'Unknown product',
        caloriesPer100g: Number(calories) || 0,
        servingLabel: 'per 100g',
        source: 'openfoodfacts',
      };
    })
    .filter(Boolean) as ApiFoodResult[];
}

export async function searchFoods(
  query: string,
  signal?: AbortSignal,
): Promise<ApiFoodResult[]> {
  // For global coverage (including India), we rely on OpenFoodFacts.
  // It is crowdsourced and contains many Indian packaged foods.
  return await searchOpenFoodFacts(query, signal);
}

