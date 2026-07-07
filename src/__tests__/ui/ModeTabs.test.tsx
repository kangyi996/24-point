import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ModeTabs } from '../../ui/ModeTabs';

describe('ModeTabs', () => {
  it('renders both tabs', () => {
    render(<ModeTabs active="solver" onChange={() => {}} />);
    expect(screen.getByText('求解器')).toBeDefined();
    expect(screen.getByText('挑战')).toBeDefined();
  });
  
  it('calls onChange when clicking challenge tab', () => {
    const fn = vi.fn();
    render(<ModeTabs active="solver" onChange={fn} />);
    fireEvent.click(screen.getByText('挑战'));
    expect(fn).toHaveBeenCalledWith('game');
  });
  
  it('highlights active tab', () => {
    render(<ModeTabs active="game" onChange={() => {}} />);
    const gameBtn = screen.getByText('挑战');
    expect(gameBtn.className).toContain('bg-');
  });
});
