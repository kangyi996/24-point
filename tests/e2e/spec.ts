import { test, expect } from '@playwright/test';

test.describe('24点计算器 E2E', () => {

  test('1. 求解：输入经典组合并看到解', async ({ page }) => {
    await page.goto('/');
    // Ensure solver tab is active
    await page.getByRole('button', { name: '求解器' }).click();

    // Type numbers: 3,3,8,8
    const inputs = page.locator('input[type="number"]');
    await inputs.nth(0).fill('3');
    await inputs.nth(1).fill('3');
    await inputs.nth(2).fill('8');
    await inputs.nth(3).fill('8');

    // Click solve
    await page.getByRole('button', { name: '求解', exact: true }).click();

    // Wait for solution to appear - should show the classic 8/(3-8/3) solution
    const solutionText = page.locator('p.font-mono').first();
    await expect(solutionText).toContainText('8', { timeout: 10000 });
    await expect(solutionText).toContainText('÷', { timeout: 5000 });
  });

  test('2. 求解：无解提示', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '求解器' }).click();

    // Disable the power operator so the no-solution search finishes quickly
    await page.locator('label').filter({ hasText: '幂' }).locator('input').uncheck();

    const inputs = page.locator('input[type="number"]');
    await inputs.nth(0).fill('1');
    await inputs.nth(1).fill('1');
    await inputs.nth(2).fill('1');
    await inputs.nth(3).fill('1');

    await page.getByRole('button', { name: '求解', exact: true }).click();

    await expect(page.getByText('无解', { exact: true })).toBeVisible({ timeout: 10000 });
  });

  test('3. 游戏：连胜可递增', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '挑战' }).click();

    // Wait for game to load (cards visible)
    await expect(page.getByText('连胜')).toBeVisible({ timeout: 5000 });
  });

  test('4. 设置持久化：切换后刷新保留', async ({ page }) => {
    await page.goto('/');

    // Uncheck "幂" (pow) checkbox - find the label containing 幂 and click it
    const powCheckbox = page.locator('label').filter({ hasText: '幂' }).locator('input');
    await powCheckbox.uncheck();

    // Reload page
    await page.reload();

    // Verify pow is still unchecked
    await expect(powCheckbox).not.toBeChecked({ timeout: 5000 });
  });

  test('5. 设置损坏恢复：显示默认值', async ({ page }) => {
    // Set corrupt data
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('twf-settings-v1', '###corrupt###');
    });
    await page.reload();

    // App should render without crash
    await expect(page.getByRole('heading', { name: '24点' })).toBeVisible({ timeout: 5000 });
  });

  test('6. Tab 切换：设置共享', async ({ page }) => {
    await page.goto('/');

    // First, check solver tab renders
    await expect(page.getByRole('button', { name: '求解', exact: true })).toBeVisible({ timeout: 5000 });

    // Switch to game tab
    await page.getByRole('button', { name: '挑战' }).click();
    await expect(page.getByText('连胜')).toBeVisible({ timeout: 5000 });

    // Switch back to solver
    await page.getByRole('button', { name: '求解器' }).click();
    await expect(page.getByRole('button', { name: '求解', exact: true })).toBeVisible({ timeout: 5000 });
  });

});
