import { BITE_PRESETS, BITES_PER_DOLLAR } from '../constants';

describe('BITE_PRESETS', () => {
  it('keeps bites and cents aligned', () => {
    Object.values(BITE_PRESETS).forEach((preset) => {
      expect(preset.bites).toBe(preset.cents);
      expect(preset.bites % 1).toBe(0);
      expect(preset.bites).toBeLessThanOrEqual(10_000);
      expect(preset.bites).toBeGreaterThanOrEqual(1);
    });
  });

  it('provides user-friendly labels', () => {
    expect(BITE_PRESETS.small.label).toMatch(/Small/i);
    expect(BITE_PRESETS.big.label).toMatch(/Big/i);
    expect(BITE_PRESETS.love.label).toMatch(/Love/i);
  });

  it('matches conversion constant', () => {
    expect(BITES_PER_DOLLAR).toBe(100);
    expect(BITE_PRESETS.love.bites).toBe(BITES_PER_DOLLAR);
  });
});

