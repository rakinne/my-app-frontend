import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (!globalThis.ResizeObserver) {
  // @ts-expect-error set polyfill
  globalThis.ResizeObserver = ResizeObserver;
}

if (typeof window !== 'undefined') {
  window.scrollTo = window.scrollTo || (() => {});
}

const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem(key: string) {
      return store[key] ?? null;
    },
    setItem(key: string, value: string) {
      store[key] = value;
    },
    removeItem(key: string) {
      delete store[key];
    },
    clear() {
      store = {};
    },
  };
})();

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  configurable: true,
});

const baseNavigator = globalThis.navigator || {};
Object.defineProperty(baseNavigator, 'vibrate', {
  value: vi.fn(),
  configurable: true,
});
if (!globalThis.navigator) {
  Object.defineProperty(globalThis, 'navigator', {
    value: baseNavigator,
    configurable: true,
  });
}

vi.mock('@capacitor/haptics', () => ({
  Haptics: {
    impact: vi.fn(() => Promise.resolve()),
  },
  ImpactStyle: {
    Light: 'Light',
    Medium: 'Medium',
  },
}));

const toastSpy = {
  success: vi.fn(),
  error: vi.fn(),
};

vi.mock('sonner', () => ({
  toast: toastSpy,
}));

