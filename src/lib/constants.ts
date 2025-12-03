// Bite conversion constants
export const BITE_TO_CENTS = 1; // 1 Bite = 1¢
export const BITES_PER_DOLLAR = 100; // 100 Bites = $1

export const BITE_PRESETS = {
  small: {
    label: "SmallBite",
    bites: 1,
    cents: 1,
  },
  big: {
    label: "BigBite",
    bites: 25,
    cents: 25,
  },
  love: {
    label: "LoveBite",
    bites: 100,
    cents: 100,
  },
} as const;

export type BitePresetType = keyof typeof BITE_PRESETS;
