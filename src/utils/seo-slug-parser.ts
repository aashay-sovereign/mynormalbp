/**
 * Programmatic SEO Slug Parser
 *
 * Parses long-tail URL slugs into structured query parameters
 * for the BP engine.
 *
 * Supported patterns:
 * - /is-130-over-85-normal
 * - /is-130-over-85-normal-for-a-40-year-old-man
 * - /is-130-over-85-normal-for-a-40-year-old-woman
 * - /normal-bp-for-a-40-year-old-man
 * - /normal-bp-for-a-40-year-old-woman
 * - /normal-bp-for-a-6-month-old-infant
 * - /normal-blood-pressure-for-30-year-old-male
 */

export interface ParsedBPQuery {
  systolic?: number;
  diastolic?: number;
  ageValue: number;
  ageUnit: 'years' | 'months' | 'weeks' | 'days';
  sex: 'male' | 'female';
  queryType: 'is-normal' | 'what-is-normal';
}

export function parseSlug(slug: string): ParsedBPQuery | null {
  if (!slug) return null;

  const s = slug.toLowerCase().replace(/[^a-z0-9-]/g, '');

  // Pattern 1: "is-{sys}-over-{dia}-normal..." 
  const isNormalMatch = s.match(
    /^is-(\d{2,3})-over-(\d{2,3})-normal(?:-for-(?:a|an)-(\d{1,3})-(year|month|week|day)-old-?(man|woman|male|female|boy|girl|infant|child)?)?$/
  );

  if (isNormalMatch) {
    const systolic = parseInt(isNormalMatch[1], 10);
    const diastolic = parseInt(isNormalMatch[2], 10);
    const ageValue = isNormalMatch[3] ? parseInt(isNormalMatch[3], 10) : 30;
    const ageUnit = normalizeAgeUnit(isNormalMatch[4] || 'year');
    const sex = normalizeSex(isNormalMatch[5] || 'male');

    if (systolic < 50 || systolic > 250 || diastolic < 30 || diastolic > 160) return null;
    if (ageValue < 0 || ageValue > 120) return null;

    return { systolic, diastolic, ageValue, ageUnit, sex, queryType: 'is-normal' };
  }

  // Pattern 2: "normal-bp-for-a-{age}-year-old-{sex}"
  const normalForMatch = s.match(
    /^normal-(?:bp|blood-pressure)-for-(?:a|an)-(\d{1,3})-(year|month|week|day)-old-?(man|woman|male|female|boy|girl|infant|child)?$/
  );

  if (normalForMatch) {
    const ageValue = parseInt(normalForMatch[1], 10);
    const ageUnit = normalizeAgeUnit(normalForMatch[2]);
    const sex = normalizeSex(normalForMatch[3] || 'male');

    if (ageValue < 0 || ageValue > 120) return null;

    return { ageValue, ageUnit, sex, queryType: 'what-is-normal' };
  }

  // Pattern 3: "normal-blood-pressure-for-{age}-year-old-{sex}"
  const normalBPForMatch = s.match(
    /^normal-blood-pressure-for-(\d{1,3})-(year|month|week|day)-old-?(man|woman|male|female|boy|girl|infant|child)?$/
  );

  if (normalBPForMatch) {
    const ageValue = parseInt(normalBPForMatch[1], 10);
    const ageUnit = normalizeAgeUnit(normalBPForMatch[2]);
    const sex = normalizeSex(normalBPForMatch[3] || 'male');

    if (ageValue < 0 || ageValue > 120) return null;

    return { ageValue, ageUnit, sex, queryType: 'what-is-normal' };
  }

  return null;
}

function normalizeAgeUnit(raw: string): 'years' | 'months' | 'weeks' | 'days' {
  if (raw.startsWith('month')) return 'months';
  if (raw.startsWith('week')) return 'weeks';
  if (raw.startsWith('day')) return 'days';
  return 'years';
}

function normalizeSex(raw: string): 'male' | 'female' {
  const female = ['woman', 'female', 'girl'];
  return female.includes(raw) ? 'female' : 'male';
}

/**
 * Generate a human-readable title from parsed query.
 */
export function generateTitle(q: ParsedBPQuery): string {
  const ageLabel = `${q.ageValue}-${q.ageUnit.replace(/s$/, '')}-old`;
  const sexLabel = q.sex === 'male' ? 'man' : 'woman';

  if (q.queryType === 'is-normal' && q.systolic && q.diastolic) {
    return `Is ${q.systolic}/${q.diastolic} Normal Blood Pressure for a ${ageLabel} ${sexLabel}?`;
  }
  return `Normal Blood Pressure for a ${ageLabel} ${sexLabel}`;
}

/**
 * Generate meta description from parsed query.
 */
export function generateDescription(q: ParsedBPQuery): string {
  const ageLabel = `${q.ageValue} ${q.ageUnit}`;
  const sexLabel = q.sex === 'male' ? 'male' : 'female';

  if (q.queryType === 'is-normal' && q.systolic && q.diastolic) {
    return `Find out if a blood pressure of ${q.systolic}/${q.diastolic} mmHg is normal for a ${ageLabel} old ${sexLabel}. Compare against clinical reference ranges from NHANES and AAP datasets.`;
  }
  return `Discover the normal blood pressure range for a ${ageLabel} old ${sexLabel} based on validated clinical data. Check your reading against population reference ranges.`;
}
