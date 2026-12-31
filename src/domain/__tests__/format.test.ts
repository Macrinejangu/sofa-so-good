import { parseNumberInput, repsLabel } from '../format';

describe('repsLabel', () => {
  it('formats ranges, fixed reps, seconds and per-side', () => {
    expect(repsLabel({ min: 10, max: 12, unit: 'reps' })).toBe('10–12');
    expect(repsLabel({ min: 12, max: 12, unit: 'reps' })).toBe('12');
    expect(repsLabel({ min: 30, max: 45, unit: 'seconds' })).toBe('30–45 s');
    expect(repsLabel({ min: 10, max: 10, unit: 'reps', perSide: true })).toBe('10 each side');
  });
});

describe('parseNumberInput', () => {
  it('accepts decimals with a dot or comma', () => {
    expect(parseNumberInput('7.5')).toBe(7.5);
    expect(parseNumberInput('7,5')).toBe(7.5);
  });
  it('returns null for blank or invalid input', () => {
    expect(parseNumberInput('')).toBeNull();
    expect(parseNumberInput('  ')).toBeNull();
    expect(parseNumberInput('abc')).toBeNull();
    expect(parseNumberInput('-3')).toBeNull();
  });
});
