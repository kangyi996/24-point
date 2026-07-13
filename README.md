# 24点计算器

四张扑克牌（1-13），通过加减乘除和括号，凑出 24 点。

## 功能

- 输入任意 4 张牌，秒出所有解
- 支持 +−×÷^ 五种运算符
- 卡牌点击选牌 + 手动输入两种方式

## 截图

![截图](screenshot.jpg)

## 技术栈

- [Tauri](https://v2.tauri.app/) 2.11
- [React](https://react.dev/) 19.1
- [TypeScript](https://www.typescriptlang.org/) 5.8
- [Vite](https://vitejs.dev/) 6.4
- [Tailwind CSS](https://tailwindcss.com/) 4.1
- [Zustand](https://zustand-demo.pmnd.rs/) 5.0
- [Vitest](https://vitest.dev/) 3.2
- [Playwright](https://playwright.dev/) 1.52

## 快速开始

```bash
git clone https://github.com/kangyi996/24-point.git
cd 24-point
pnpm install
pnpm tauri dev
```

构建 .exe：

```bash
pnpm tauri build
```

## 求解算法

对 4 个数字生成全部排列（24 种），对每种排列递归尝试 5 种括号结构（Catalan 数 C₃）和所有运算符组合。指数运算限制底数 ≤13、指数 ≤5、中间值 ≤2²⁰ 防止溢出；除零自动跳过；交换律去重（`a+b` 与 `b+a` 视为同解）。

~~玩抖音24点小游戏有感~~
