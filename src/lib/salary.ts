import { salaryLabels } from './schemas';
import type { SalaryLabel } from '../types/job';
import { InvalidJobDataError } from './job-errors';

export interface SalaryBounds {
  min: number;
  max: number | null;
}

const salaryBounds: Record<SalaryLabel, SalaryBounds> = {
  'Under $50K': { min: 0, max: 49_999 },
  '$50K - $60K': { min: 50_000, max: 60_000 },
  '$60K - $70K': { min: 60_000, max: 70_000 },
  '$70K - $80K': { min: 70_000, max: 80_000 },
  '$80K - $90K': { min: 80_000, max: 90_000 },
  '$90K - $100K': { min: 90_000, max: 100_000 },
  '$100K - $125K': { min: 100_000, max: 125_000 },
  '$125K - $150K': { min: 125_000, max: 150_000 },
  '$150K - $175K': { min: 150_000, max: 175_000 },
  '$175K - $200K': { min: 175_000, max: 200_000 },
  'Over $200K': { min: 200_000, max: null },
};

export function salaryLabelToBounds(label: SalaryLabel): SalaryBounds {
  return salaryBounds[label];
}

export function salaryBoundsToLabel(min: number, max: number | null): SalaryLabel {
  for (const label of salaryLabels) {
    const bounds = salaryBounds[label];
    if (bounds.min === min && bounds.max === max) return label;
  }

  throw new InvalidJobDataError(
    `Unsupported salary bounds: ${min} to ${max === null ? 'unbounded' : max}`,
  );
}
