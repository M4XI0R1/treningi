import type { Exercise, Muscle, Plan, Settings } from './types';
import { uid } from './util';

export const DEFAULT_SETTINGS: Settings = {
  restSeconds: 120,
  barKg: 20,
  plates: [25, 20, 15, 10, 5, 2.5, 1.25],
  lastExportAt: null,
  theme: 'categories',
  weeklyGoal: 4,
};

export const REST_OPTIONS = [60, 90, 120, 150, 180, 240];

/** [nazwa, partia, serie, powt. od, powt. do, RIR, przerwa w s] */
type Row = [name: string, muscle: Muscle, sets: number, repsMin: number, repsMax: number, rir?: string, rest?: number];

export interface Preset {
  id: string;
  name: string;
  description: string;
  note?: string;
  plans: [name: string, rows: Row[]][];
}

const PDF_NOTE =
  'RIR to zapas powtórzeń w kolejnych seriach. Opuszczaj ciężar przez 2–3 s. Po osiągnięciu górnego limitu przy założonym RIR zwiększ ciężar o 2–5%. Rozgrzewkę licz osobno.';

/** Plan 4-dniowy z pliku „Plan treningowy.pdf” (pon. / wt. / czw. / sob.). */
export const PLAN_4_DNI: Preset = {
  id: 'upper-lower-4',
  name: 'Plan 4-dniowy',
  description: 'Upper 1 · Lower + brzuch · Upper 2 · Upper 3 + brzuch (z RIR i przerwami)',
  note: PDF_NOTE,
  plans: [
    [
      'Upper 1',
      [
        ['Smith • wyciskanie na skosie 30°', 'Klatka', 3, 6, 10, '2/2/1', 180],
        ['Wiosłowanie z podparciem klatki', 'Plecy', 3, 8, 12, '2/1/1', 150],
        ['Rozpiętki na bramie z dołu do góry', 'Klatka', 2, 10, 15, '2/1', 120],
        ['Wznosy bokiem na wyciągu', 'Barki', 3, 12, 20, '1/1/0–1', 90],
        ['Ściąganie drążka neutralnie', 'Plecy', 2, 8, 12, '2/1', 150],
        ['Triceps nad głową na wyciągu', 'Triceps', 2, 10, 15, '2/1', 120],
        ['Uginanie ze sztangą EZ stojąc', 'Biceps', 2, 8, 12, '2/1', 120],
      ],
    ],
    [
      'Lower + brzuch',
      [
        ['Suwnica 45°', 'Czworogłowe', 4, 8, 12, '2/2/1/1', 180],
        ['RDL na Smithie', 'Dwugłowe', 3, 6, 10, '3/2/2', 180],
        ['Uginanie nóg siedząc', 'Dwugłowe', 4, 8, 15, '2/1/1/0–1', 120],
        ['Prostowanie nóg na maszynie', 'Czworogłowe', 3, 10, 15, '1/1/0–1', 120],
        ['Hip thrust na maszynie', 'Pośladki', 2, 8, 12, '2/1', 150],
        ['Wspięcia na palce stojąc', 'Łydki', 4, 8, 15, '2/1/1/0–1', 120],
        ['Allahy na wyciągu (cable crunch)', 'Brzuch', 3, 10, 15, '2/1/0–1', 90],
      ],
    ],
    [
      'Upper 2',
      [
        ['Podciąganie neutralne z ciężarem', 'Plecy', 3, 6, 10, '2/1/1', 180],
        ['Wyciskanie hantli na skosie 15°', 'Klatka', 3, 8, 12, '2/2/1', 180],
        ['Wiosłowanie szeroko z podparciem', 'Plecy', 3, 8, 12, '2/1/1', 150],
        ['Wznosy bokiem na maszynie', 'Barki', 3, 10, 20, '1/1/0–1', 90],
        ['Odwrotny butterfly', 'Barki', 2, 12, 20, '1/0–1', 90],
        ['Bayesian curl na wyciągu', 'Biceps', 2, 10, 15, '2/1', 120],
        ['Pushdown z liną', 'Triceps', 2, 10, 15, '2/1', 120],
      ],
    ],
    [
      'Upper 3 + brzuch',
      [
        // W PDF przerwa 90–120 s; zapisuję 120 s (górna granica), skrócisz ją przyciskiem „Pomiń”.
        ['Wznosy bokiem na maszynie', 'Barki', 4, 12, 20, '2/1/1/0–1', 120],
        ['Uginanie hantli z supinacją siedząc', 'Biceps', 3, 8, 12, '2/1/1', 120],
        ['Pushdown z dwoma uchwytami', 'Triceps', 3, 10, 15, '2/1/1', 120],
        ['Rozpiętki na maszynie pec deck', 'Klatka', 3, 10, 15, '2/2/1', 120],
        ['Pullover na maszynie lub wyciągu', 'Plecy', 2, 10, 15, '2/1', 120],
        ['Odwrotny butterfly', 'Barki', 2, 15, 25, '1/0–1', 90],
        ['Kolana w podporze • podwiń miednicę', 'Brzuch', 3, 10, 20, '2/1/0–1', 90],
      ],
    ],
  ],
};

export const PLAN_PPUL: Preset = {
  id: 'ppul',
  name: 'PPUL (przykład)',
  description: 'Push · Pull · Upper · Lower, po 5 ćwiczeń',
  plans: [
    [
      'Push',
      [
        ['Wyciskanie sztangi na ławce płaskiej', 'Klatka', 4, 5, 8],
        ['Wyciskanie hantli na skosie dodatnim', 'Klatka', 3, 8, 12],
        ['Wyciskanie żołnierskie', 'Barki', 3, 6, 10],
        ['Wznosy hantli bokiem', 'Barki', 3, 12, 15],
        ['Prostowanie ramion na wyciągu', 'Triceps', 3, 10, 15],
      ],
    ],
    [
      'Pull',
      [
        ['Podciąganie nachwytem', 'Plecy', 4, 6, 10],
        ['Wiosłowanie sztangą', 'Plecy', 3, 8, 10],
        ['Ściąganie drążka do klatki', 'Plecy', 3, 10, 12],
        ['Face pull', 'Barki', 3, 12, 15],
        ['Uginanie ramion ze sztangą', 'Biceps', 3, 8, 12],
      ],
    ],
    [
      'Upper',
      [
        ['Wyciskanie hantli na ławce płaskiej', 'Klatka', 3, 8, 10],
        ['Wiosłowanie hantlem', 'Plecy', 3, 8, 12],
        ['Wyciskanie hantli siedząc', 'Barki', 3, 8, 12],
        ['Uginanie ramion młotkowe', 'Biceps', 3, 10, 12],
        ['Wyciskanie francuskie', 'Triceps', 3, 10, 12],
      ],
    ],
    [
      'Lower',
      [
        ['Przysiad ze sztangą', 'Czworogłowe', 4, 5, 8],
        ['Martwy ciąg rumuński', 'Dwugłowe', 3, 8, 10],
        ['Hip thrust', 'Pośladki', 3, 8, 12],
        ['Wspięcia na palce stojąc', 'Łydki', 4, 10, 15],
        ['Unoszenie nóg w zwisie', 'Brzuch', 3, 10, 15],
      ],
    ],
  ],
};

export const PRESETS: Preset[] = [PLAN_4_DNI, PLAN_PPUL];

/**
 * Buduje plany z gotowego zestawu. Ćwiczenia o tej samej nazwie (z katalogu albo
 * powtarzające się w zestawie) dostają to samo ID, więc ich historia zostaje podpięta.
 * `catalog` to katalog, do którego dopisujemy nowe ćwiczenia.
 */
export function buildPreset(
  preset: Preset,
  catalog: Map<string, Exercise>,
  lookup: (name: string) => Exercise | undefined = () => undefined,
): { plans: Plan[]; created: number; reused: number } {
  let created = 0;
  let reused = 0;
  const local = new Map<string, Exercise>();
  const plans: Plan[] = preset.plans.map(([name, rows]) => ({
    id: uid(),
    name,
    note: preset.note,
    exercises: rows.map(([exName, muscle, sets, repsMin, repsMax, rir, rest]) => {
      const key = exName.toLocaleLowerCase('pl-PL');
      let ex = local.get(key) ?? lookup(exName);
      if (ex && !local.has(key)) reused++;
      if (!ex) {
        ex = { id: uid(), name: exName, muscle };
        catalog.set(ex.id, ex);
        created++;
      }
      local.set(key, ex);
      return { id: uid(), exerciseId: ex.id, sets, repsMin, repsMax, rir, rest };
    }),
  }));
  return { plans, created, reused };
}

/** Plan startowy przy pierwszym uruchomieniu: plan 4-dniowy z PDF. */
export function defaultPlans(): { exercises: Exercise[]; plans: Plan[] } {
  const catalog = new Map<string, Exercise>();
  const { plans } = buildPreset(PLAN_4_DNI, catalog);
  return { exercises: [...catalog.values()], plans };
}
