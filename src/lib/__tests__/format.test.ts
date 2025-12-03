import { bitesToDollars, bitesToXRP, formatBites, formatDate } from '../format';

describe('format helpers', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  it('converts bites to dollars with penny precision', () => {
    expect(bitesToDollars(250)).toBe('2.50');
    expect(bitesToDollars(255)).toBe('2.55');
    expect(bitesToDollars(1)).toBe('0.01');
    expect(bitesToDollars(-75)).toBe('-0.75');
  });

  it('converts bites to XRP using fixed rate', () => {
    expect(bitesToXRP(100)).toBeCloseTo(0.03);
    expect(bitesToXRP(0)).toBe(0);
    expect(bitesToXRP(-150)).toBeCloseTo(-0.045);
  });

  it('formats bites with grouping', () => {
    expect(formatBites(1500)).toBe('1,500 Bites');
    expect(formatBites(0)).toBe('0 Bites');
  });

  it('formats dates consistently', () => {
    const fixedDate = new Date('2025-11-21T15:30:00Z');
    const formatted = formatDate(fixedDate);
    expect(formatted).toContain('2025');
    expect(formatted).toMatch(/Nov|Dec|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct/);
  });
});

