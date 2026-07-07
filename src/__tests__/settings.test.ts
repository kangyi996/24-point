import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock localStorage with spies
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock });

type PersistApi = {
  hasHydrated: () => boolean;
  onFinishHydration: (cb: () => void) => () => void;
};

/** Reset modules and wait for zustand persist hydration to complete. */
async function getStore() {
  vi.resetModules();
  const mod = await import('../store/settings');
  const useSettings = mod.useSettings;
  const persist = useSettings.persist as PersistApi;

  // zustand v5 persist hydrates asynchronously — wait for it
  if (!persist.hasHydrated()) {
    await new Promise<void>((resolve) => {
      let resolved = false;
      const done = () => {
        if (!resolved) {
          resolved = true;
          resolve();
        }
      };
      const unsub = persist.onFinishHydration(done);
      // Safety net: onFinishHydration never fires on corrupt data errors
      setTimeout(() => { unsub(); done(); }, 200);
    });
  }

  return useSettings;
}

describe('useSettings', () => {
  beforeEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
  });

  it('should have default operator toggles all true', async () => {
    const useSettings = await getStore();
    const { settings } = useSettings.getState();
    expect(settings.operatorToggles.add).toBe(true);
    expect(settings.operatorToggles.sub).toBe(true);
    expect(settings.operatorToggles.mul).toBe(true);
    expect(settings.operatorToggles.div).toBe(true);
    expect(settings.operatorToggles.pow).toBe(true);
  });

  it('should have default number toggles all true', async () => {
    const useSettings = await getStore();
    const { settings } = useSettings.getState();
    for (let i = 1; i <= 13; i++) {
      expect(settings.numberToggles[i as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13]).toBe(true);
    }
  });

  it('should toggle operator off and on', async () => {
    const useSettings = await getStore();
    useSettings.getState().setOperatorToggle('pow', false);
    expect(useSettings.getState().settings.operatorToggles.pow).toBe(false);

    useSettings.getState().setOperatorToggle('pow', true);
    expect(useSettings.getState().settings.operatorToggles.pow).toBe(true);
  });

  it('should toggle number off', async () => {
    const useSettings = await getStore();
    useSettings.getState().setNumberToggle(11, false);
    expect(useSettings.getState().settings.numberToggles[11]).toBe(false);
  });

  it('should reset to defaults', async () => {
    const useSettings = await getStore();
    useSettings.getState().setOperatorToggle('pow', false);
    useSettings.getState().setNumberToggle(1, false);
    useSettings.getState().resetToDefaults();
    expect(useSettings.getState().settings.operatorToggles.pow).toBe(true);
    expect(useSettings.getState().settings.numberToggles[1]).toBe(true);
  });

  it('should persist settings to localStorage', async () => {
    const useSettings = await getStore();
    useSettings.getState().setOperatorToggle('pow', false);

    const stored = JSON.parse(localStorageMock.getItem('twf-settings-v1')!);
    // zustand persist wraps the full state under `state`
    expect(stored.state.settings.operatorToggles.pow).toBe(false);
  });

  it('should recover from corrupt localStorage data', async () => {
    localStorageMock.setItem('twf-settings-v1', '###not-json###');
    const useSettings = await getStore();
    // After recovery, should be defaults
    expect(useSettings.getState().settings.operatorToggles.add).toBe(true);
  });

  it('should recover from null operatorToggles in localStorage', async () => {
    localStorageMock.setItem(
      'twf-settings-v1',
      JSON.stringify({ state: { settings: { operatorToggles: null } } }),
    );
    const useSettings = await getStore();
    expect(useSettings.getState().settings.operatorToggles.add).toBe(true);
  });

  it('should load valid persisted data correctly', async () => {
    localStorageMock.setItem(
      'twf-settings-v1',
      JSON.stringify({
        state: {
          settings: {
            operatorToggles: {
              add: true,
              sub: true,
              mul: true,
              div: true,
              pow: false,
            },
            numberToggles: Object.fromEntries(
              [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((n) => [n, n !== 13]),
            ),
          },
        },
      }),
    );
    const useSettings = await getStore();
    expect(useSettings.getState().settings.operatorToggles.pow).toBe(false);
    expect(useSettings.getState().settings.numberToggles[13]).toBe(false);
  });
});
