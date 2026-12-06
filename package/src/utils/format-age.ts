export type AgeUnit = 's' | 'm' | 'h' | 'd' | 'w' | 'mo' | 'y';

const AGE_UNIT_SECONDS: Record<AgeUnit, number> = {
  s: 1,
  m: 60,
  h: 3_600,
  d: 86_400,
  w: 604_800,
  mo: 2_592_000,
  y: 31_536_000,
};

export interface FormatAgeOptions<U extends AgeUnit = AgeUnit> {
  /** Ages under this many seconds read as `now`; 60 by default */
  nowBelow?: number;
  /** Text of an age under `nowBelow`; `now` by default */
  now?: string;
  /** Units from the smallest to the largest; the largest has no upper limit. `m`, `h`, `d`, `w`, `mo`, `y` by default */
  units?: readonly U[];
  /** Joins the whole number and its unit; `4m` by default */
  format?: (value: number, unit: U) => string;
}

const DEFAULT_UNITS: readonly AgeUnit[] = ['m', 'h', 'd', 'w', 'mo', 'y'];

const joinAge = (value: number, unit: AgeUnit) => `${value}${unit}`;

export function formatAge<U extends AgeUnit = AgeUnit>(
  seconds: number,
  options: FormatAgeOptions<U> = {}
): string {
  const {
    nowBelow = 60,
    now = 'now',
    units = DEFAULT_UNITS as readonly U[],
    format = joinAge,
  } = options;
  if (!Number.isFinite(seconds)) {
    return '';
  }
  const age = Math.max(0, seconds);
  if (age < nowBelow || units.length === 0) {
    return now;
  }
  const unit =
    units.find((_, i) => i === units.length - 1 || age < AGE_UNIT_SECONDS[units[i + 1]]) ??
    units[0];
  return format(Math.floor(age / AGE_UNIT_SECONDS[unit]), unit);
}
