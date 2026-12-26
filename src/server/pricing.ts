import type {
  CommissionType,
  FinishTier,
  QuoteEstimateInput,
  QuoteEstimateResult,
  ScaleFormat,
} from '../types.ts';

const COMMISSION_BASE: Record<CommissionType, { min: number; max: number; days: [number, number] }> = {
  figure: { min: 220, max: 310, days: [8, 14] },
  diorama: { min: 340, max: 490, days: [12, 20] },
  prop_replica: { min: 130, max: 210, days: [5, 9] },
  display_case: { min: 115, max: 185, days: [4, 7] },
};

const SCALE_MULTIPLIER: Record<ScaleFormat, number> = {
  '1:12': 0.85,
  '1:10': 1.0,
  '1:6': 1.32,
  '1:4': 1.85,
};

const FINISH_MULTIPLIER: Record<FinishTier, { mult: number; extraDays: number }> = {
  collector: { mult: 1.0, extraDays: 0 },
  artisan: { mult: 1.24, extraDays: 3 },
  museum: { mult: 1.52, extraDays: 6 },
};

export function sanitizeCommissionType(raw: unknown): CommissionType {
  if (raw === 'figure' || raw === 'diorama' || raw === 'prop_replica' || raw === 'display_case') {
    return raw;
  }
  return 'figure';
}

export function sanitizeScaleFormat(raw: unknown): ScaleFormat {
  if (raw === '1:12' || raw === '1:10' || raw === '1:6' || raw === '1:4') {
    return raw;
  }
  return '1:6';
}

export function sanitizeFinishTier(raw: unknown): FinishTier {
  if (raw === 'collector' || raw === 'artisan' || raw === 'museum') {
    return raw;
  }
  return 'artisan';
}

export function calculateQuoteEstimate(input: QuoteEstimateInput): QuoteEstimateResult {
  const base = COMMISSION_BASE[input.commissionType];
  const scaleMult = SCALE_MULTIPLIER[input.scaleFormat];
  const finish = FINISH_MULTIPLIER[input.finishTier];

  const sculptMin = Math.round((base.min * scaleMult * finish.mult) / 5) * 5;
  const sculptMax = Math.round((base.max * scaleMult * finish.mult) / 5) * 5;

  let optionsMin = 0;
  let optionsMax = 0;
  if (input.ledLighting) {
    optionsMin += 45;
    optionsMax += 75;
  }
  if (input.numberedPlaque) {
    optionsMin += 25;
    optionsMax += 40;
  }

  const dispatchFee = input.scaleFormat === '1:4' || input.commissionType === 'diorama' ? 28 : 18;
  const totalMin = sculptMin + optionsMin + dispatchFee;
  const totalMax = sculptMax + optionsMax + dispatchFee;

  const minDays = base.days[0] + finish.extraDays + (input.ledLighting ? 2 : 0);
  const maxDays = base.days[1] + finish.extraDays + (input.ledLighting ? 3 : 0);

  return {
    sculptMin,
    sculptMax,
    optionsMin,
    optionsMax,
    dispatchFee,
    totalMin,
    totalMax,
    turnaround: `${minDays}–${maxDays} business days`,
  };
}
