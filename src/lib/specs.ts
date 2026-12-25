import tullomer from '@/data/tullomer.json';

type Spec = {
  value: number | string;
  unit: string;
  method: string | null;
  source?: string;
};

type Comparison = {
  unit: string;
  items: { name: string; value: number }[];
};

export const data = tullomer;

export function getSpec(path: string): Spec {
  const node = path
    .split('.')
    .reduce<unknown>((obj, key) => (obj as Record<string, unknown> | undefined)?.[key], tullomer);
  if (node === undefined) throw new Error(`Unknown Tullomer spec path: "${path}"`);
  return node as Spec;
}

export function spec(path: string): string {
  const { value, unit } = getSpec(path);
  if (!unit) return String(value);
  return unit === '%' ? `${value}%` : `${value} ${unit}`;
}

export const specMethod = (path: string) => getSpec(path).method;

export const comparison = (key: keyof typeof tullomer.comparison): Comparison => tullomer.comparison[key];
