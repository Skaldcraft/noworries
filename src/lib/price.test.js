import { describe, it, expect } from 'vitest';
import {
  getPriceRangeLabelForMarket,
  getBudgetLabelsForMarket,
  formatCurrencyForMarket,
} from './price.js';

describe('market-aware price labels', () => {
  it('uses USD wording for the US', () => {
    expect(getPriceRangeLabelForMarket('en', 'us', 'under15')).toBe('Under $15');
    expect(getPriceRangeLabelForMarket('en', 'us', '15-35')).toBe('$15–$35');
    expect(getPriceRangeLabelForMarket('en', 'us', '70-150')).toBe('$70–$150');
    expect(getBudgetLabelsForMarket('en', 'us').all).toBe('All budgets');
  });

  it('uses CAD wording for Canada', () => {
    expect(getPriceRangeLabelForMarket('en', 'ca', 'under15')).toBe('Under C$15');
    expect(getPriceRangeLabelForMarket('en', 'ca', '35-70')).toBe('C$35–C$70');
  });

  it('keeps Spanish euro labels unchanged', () => {
    expect(getPriceRangeLabelForMarket('es', 'es', 'under15')).toBe('Hasta 15€');
    expect(getPriceRangeLabelForMarket('es', 'es', '15-35')).toBe('15€–35€');
    expect(getBudgetLabelsForMarket('es', 'es').all).toBe('Todos');
  });

  it('normalizes legacy range keys', () => {
    expect(getPriceRangeLabelForMarket('en', 'us', '0-15')).toBe('Under $15');
    expect(getPriceRangeLabelForMarket('en', 'us', 'under-15')).toBe('Under $15');
  });

  it('formats amounts per market', () => {
    expect(formatCurrencyForMarket('en', 'us', 25)).toBe('$25');
    expect(formatCurrencyForMarket('en', 'ca', 25)).toMatch(/25$/);
    expect(formatCurrencyForMarket('es', 'es', 25)).toBe('25€');
  });
});
