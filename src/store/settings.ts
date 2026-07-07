import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Settings, OperatorType, NumberCard } from '../shared/types';
import {
  DEFAULT_OPERATOR_TOGGLES,
  DEFAULT_NUMBER_TOGGLES,
  OPERATORS,
  NUMBER_CARDS,
} from '../shared/constants';

interface SettingsState {
  settings: Settings;
  setOperatorToggle: (op: OperatorType, value: boolean) => void;
  setNumberToggle: (num: NumberCard, value: boolean) => void;
  resetToDefaults: () => void;
}

const defaultSettings: Settings = {
  operatorToggles: { ...DEFAULT_OPERATOR_TOGGLES },
  numberToggles: { ...DEFAULT_NUMBER_TOGGLES },
};

function validateSettings(data: unknown): { settings: Settings; wasCorrupt: boolean } {
  const result: Settings = {
    operatorToggles: { ...DEFAULT_OPERATOR_TOGGLES },
    numberToggles: { ...DEFAULT_NUMBER_TOGGLES },
  };

  if (!data || typeof data !== 'object') {
    return { settings: result, wasCorrupt: true };
  }
  const d = data as Record<string, unknown>;
  let wasCorrupt = false;

  if (d.operatorToggles && typeof d.operatorToggles === 'object') {
    const ot = d.operatorToggles as Record<string, unknown>;
    for (const key of OPERATORS) {
      if (typeof ot[key] === 'boolean') {
        result.operatorToggles[key] = ot[key];
      }
    }
  } else {
    wasCorrupt = true;
  }

  if (d.numberToggles && typeof d.numberToggles === 'object') {
    const nt = d.numberToggles as Record<string, unknown>;
    for (const n of NUMBER_CARDS) {
      if (typeof nt[String(n)] === 'boolean') {
        result.numberToggles[n] = nt[String(n)] as boolean;
      }
    }
  } else {
    wasCorrupt = true;
  }

  return { settings: result, wasCorrupt };
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      settings: {
        operatorToggles: { ...DEFAULT_OPERATOR_TOGGLES },
        numberToggles: { ...DEFAULT_NUMBER_TOGGLES },
      },

      setOperatorToggle: (op, value) =>
        set((state) => ({
          settings: {
            ...state.settings,
            operatorToggles: { ...state.settings.operatorToggles, [op]: value },
          },
        })),

      setNumberToggle: (num, value) =>
        set((state) => ({
          settings: {
            ...state.settings,
            numberToggles: { ...state.settings.numberToggles, [num]: value },
          },
        })),

      resetToDefaults: () =>
        set({ settings: defaultSettings }),
    }),
    {
      name: 'twf-settings-v1',
      version: 1,
      merge: (persistedState, currentState) => {
        const raw = persistedState as { settings?: unknown } | undefined;
        if (!raw?.settings) return currentState;
        try {
          const { settings, wasCorrupt } = validateSettings(raw.settings);
          if (wasCorrupt && import.meta.env.DEV) {
            console.warn('[Settings] 检测到损坏的设置数据，已回退默认值');
          }
          return { ...currentState, settings };
        } catch {
          return currentState;
        }
      },
    },
  ),
);
