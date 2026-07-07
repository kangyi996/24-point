import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Layout } from '../../ui/Layout';

describe('Layout', () => {
  it('renders the title "24点"', () => {
    render(<Layout>content</Layout>);
    expect(screen.getByText('24点')).toBeDefined();
  });

  it('renders subtitle', () => {
    render(<Layout>content</Layout>);
    expect(screen.getByText('四张牌算出24点')).toBeDefined();
  });

  it('renders children', () => {
    render(<Layout><span data-testid="child">hello</span></Layout>);
    expect(screen.getByTestId('child')).toBeDefined();
  });

  it('renders footer', () => {
    render(<Layout>content</Layout>);
    expect(screen.getByText('24点计算器')).toBeDefined();
  });

  it('renders settings bar when provided', () => {
    render(<Layout settingsBar={<div data-testid="settings">Settings</div>}>content</Layout>);
    expect(screen.getByTestId('settings')).toBeDefined();
  });
});
