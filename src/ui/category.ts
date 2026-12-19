import { state } from '../store';
import type { Plan } from '../types';
import { h, icon } from '../util';

/**
 * Wygląd planu: kolor (cat-push/pull/upper/lower/none) i ikona.
 * Ikona wynika z nazwy (Push ↑, Pull ↓, Upper hantle, Lower piorun).
 * Kolor też z nazwy, chyba że kilka planów dostałoby ten sam: wtedy kolory
 * idą po kolei w rotacji, żeby każdy dzień był rozpoznawalny (np. Upper 1/2/3).
 */
export type CatColor = 'push' | 'pull' | 'upper' | 'lower' | 'none';
export interface Category {
  color: CatColor;
  icon: string;
}

const ICON: Record<CatColor, string> = {
  push: 'arrowUp',
  pull: 'arrowDown',
  upper: 'dumbbell',
  lower: 'bolt',
  none: 'star',
};

const ORDER: CatColor[] = ['upper', 'pull', 'lower', 'push'];

function keyword(name: string): CatColor | null {
  const n = name.toLocaleLowerCase('pl-PL');
  if (/push|pchan/.test(n)) return 'push';
  if (/pull|ciąg/.test(n)) return 'pull';
  if (/upper|gór/.test(n)) return 'upper';
  if (/lower|dół|dol|nogi|leg/.test(n)) return 'lower';
  return null;
}

let cache: { key: string; byPlan: Map<string, CatColor> } | null = null;

function planColors(): Map<string, CatColor> {
  const key = state.plans.map((p) => `${p.id}:${p.name}`).join('|');
  if (cache?.key === key) return cache.byPlan;
  const kws = state.plans.map((p) => keyword(p.name));
  const unique = kws.every((k, i) => k !== null && kws.indexOf(k) === i);
  const byPlan = new Map<string, CatColor>(
    state.plans.map((p, i) => [p.id, unique ? kws[i]! : ORDER[i % ORDER.length]]),
  );
  cache = { key, byPlan };
  return byPlan;
}

export function categoryOf(planId: string | null | undefined, name = ''): Category {
  const kw = keyword(name);
  const color = (planId && planColors().get(planId)) || kw || 'none';
  return { color, icon: ICON[kw ?? color] };
}

export function planCategory(plan: Plan): Category {
  return categoryOf(plan.id, plan.name);
}

export function catBadge(cat: Category, size: 'sm' | 'md' | 'lg' = 'md') {
  return h(
    'span',
    { class: `cat-badge cat-${cat.color} cat-badge-${size}`, 'aria-hidden': 'true' },
    icon(cat.icon, size === 'sm' ? 18 : 20),
  );
}
