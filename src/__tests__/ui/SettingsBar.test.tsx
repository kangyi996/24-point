import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SettingsBar } from '../../ui/settings/SettingsBar';

vi.mock('../../store/settings', () => ({
  useSettings: () => ({
    settings: {
      operatorToggles: { add: true, sub: true, mul: true, div: true, pow: true },
      numberToggles: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(n => [n, true])),
    },
    setOperatorToggle: vi.fn(),
    setNumberToggle: vi.fn(),
    resetToDefaults: vi.fn(),
  }),
}));

describe('SettingsBar', () => {
  it('renders operator labels', () => {
    render(<SettingsBar />);
    expect(screen.getByText('加')).toBeDefined();
    expect(screen.getByText('幂')).toBeDefined();
  });

  it('renders number labels', () => {
    render(<SettingsBar />);
    expect(screen.getByText('A')).toBeDefined();
    expect(screen.getByText('K')).toBeDefined();
  });

  it('has reset button', () => {
    render(<SettingsBar />);
    expect(screen.getByText('恢复默认')).toBeDefined();
  });
});
