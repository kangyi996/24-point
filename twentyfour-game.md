# 24点计算器 (TwentyFour) — 工作计划书

## TL;DR

> **快速摘要**: 使用 Tauri + React + TypeScript 构建 Windows 桌面 GUI 应用「24点计算器」。包含求解器（输入 4 个数字、可选运算符、列出全部解）和游戏模式（随机出题、计时、连胜计数）。采用 TDD 工作流，全程中文界面，简洁现代风格。
>
> **交付物**:
> - 一个可运行的 Tauri 桌面应用（位于 `K:\xxq\twentyfour-game\`）
> - 求解器引擎（支持 + - × ÷ ^ 与括号，去重、超时、指数剪枝）
> - 游戏模式（随机生成保证有解的题目、计时、连胜、查看答案）
> - 设置持久化（运算符与数字范围勾选跨会话保留）
> - 完整单元测试（vitest）+ 关键流程 E2E（Playwright）
>
> **预计工作量**: Large
> **可并行执行**: YES - 4 个 Wave
> **关键路径**: Task 1 → Task 3 → Task 6 → Task 8 → Task 12 → Task 14 → F1-F4

---

## Context

### Original Request
用户需要一个 24 点计算器：4 个数字（取自扑克 1-13）通过运算符与括号组合得到 24。包含独立求解场景和带连胜计时的游戏模式。中文界面、简洁现代风、桌面应用。

### Interview Summary
**关键讨论**:
- 产品形态: Tauri 桌面 GUI（轻量、低内存、现代栈）
- 核心功能: 求解器 + 游戏模式（融合提示/答案到游戏，不再单独做练习模式）
- 运算: 用户可勾选 + - × ÷ ^ 中任意运算符（括号始终启用）
- 数字范围: 1-13 可勾选启用（默认全开）
- 求解输出: 默认展示一个解，可展开看不重复的全部解
- 求解输入: 同时支持手动输入框 + 点击选牌两种方式
- 游戏模式: 随机出题（不限时）；显示每题用时 + 累计总用时；连胜计数在「查看答案」或「提交错误表达式」时清零；无排行榜
- 设置持久化: 用户勾选的运算符/数字范围跨会话保留
- 测试: TDD（红/绿/重构）

**研究结论**:
- 工作区 `K:\xxq` 不是 git 仓库，包含无关文件；新建独立项目目录 `K:\xxq\twentyfour-game\` 隔离
- 未检测到 OpenSpec/Spec Kit 等 SDD 框架，按传统 TDD 流程
- 无既有约定需对齐，按 `create-tauri-app` 官方模板标准目录布局

### Metis Review
**识别的 Gap（已处理）**:
- 求解器超时保护 → 默认 5 秒超时 + 用户可取消（Web Worker 实现后台计算，避免 UI 冻结）
- 浮点精度 → 使用 epsilon 比较 `|result - 24| < 1e-6`；中间结果允许非整数
- 指数爆炸 → 底数限制 0-13、指数限制 0-5、中间结果绝对值不超过 2^20；超界分支剪枝
- 无解题处理 → 求解器显示「无解」；游戏模式自动跳过无解题（重试最多 100 次）
- 除零保护 → 搜索过程中跳过除零分支（不抛异常）
- 解的重复 → 按结合律/交换律规范化去重（如 `(a+b)*c` 与 `(b+a)*c` 视为同解）
- 设置文件损坏 → 加载时验证 schema，失败回退默认值
- 游戏模式连续无解题 → 最多 100 次重试，仍失败则提示「未能生成有解题目，请放宽设置」并允许手动新题
- 查看答案的展示 → 仍是「默认一个解，可展开全部」与求解器一致
- 连胜计数持久化 → 用户已选「无排行榜」，连胜在应用关闭后丢失重置（仅内存）
- 计时器 → 每题自求解器首次计算开始、用户提交/查看答案时停止；累计跨题保留不重置

**未询问/无需询问的需求**：键盘快捷键（Enter=提交、Esc=清空）、最小窗口尺寸（800x600）、动画（极简）、计时是否在窗口失焦时暂停（不暂停，简单实现）。

---

## Work Objectives

### Core Objective
构建一个 Windows 平台的 Tauri + React + TypeScript 桌面应用「24点计算器」，包含求解器和游戏模式两种核心体验，遵循 TDD 开发流程。

### Concrete Deliverables
- `K:\xxq\twentyfour-game\` 完整可运行项目
- 求解器引擎（纯 TypeScript，可被单元测试与 Web Worker 调用）
- 游戏题库生成器（依赖求解器作为有解性预言机）
- 桌面 UI（MenuBar + Tabs + SettingsBar + Solver 视图 + Game 视图）
- 持久化设置（localStorage via zustand persist）
- 完整 vitest 单测覆盖关键算法
- Playwright E2E 冒烟测试

### Definition of Done
- [ ] `cd K:\xxq\twentyfour-game && pnpm install && pnpm tauri dev` 能成功启动并显示界面
- [ ] `pnpm test` 全部通过，覆盖率满足关键模块（solver, generator, settings store, game reducer）≥90%
- [ ] `pnpm test:e2e` 关键用户旅程通过（求解 + 游戏连胜 + 设置持久化）
- [ ] `pnpm tauri build` 产出可分发 .exe/.msi
- [ ] 启动应用后断网运行仍可用（无外部依赖）

### Must Have
- 求解器正确解析 4 个数字 + 用户启用运算符 + 括号，返回所有不重复的、表达式规范的解
- 求解器对无解输入明确返回「无解」结果
- 游戏模式只能生成有解的题目（受用户运算符/数字范围设置约束）
- 计时器正确记录每题用时和累计用时
- 连胜计数在「查看答案」和「提交错误表达式」时清零，正确答对时+1
- 设置（运算符、数字范围）持久化跨应用重启保留
- 全部界文字使用简体中文
- TDD：每个核心模块先写失败测试再实现

### Must NOT Have (Guardrails)
- **不做**：在线多人、跨设备同步、排行榜、限时挑战模式
- **不做**：阶乘、平方根、数字拼接等扩展运算符（仅 + - × ÷ ^）
- **不做**：声音、复杂动画、过场特效、彩带庆祝
- **不做**：暗色/亮色主题切换、多语言切换
- **不做**：自研 UI 组件库（使用 shadcn/ui 或 Radix 等成熟库）
- **不做**：移动端、平板适配（Tauri 桌面端唯一）
- **不做**：教程/帮助系统、新手引导
- **不做**：用户账号、云端数据、登录认证
- **避免 AI slop**：禁止过度抽象（如不必要的工厂、策略模式堆叠）、禁止冗余注释、禁止 `any` 滥用、禁止空 catch、禁止上文遗留的死代码

### Spec Framework Integration
未检测到任何 SDD 框架，跳过本节。

---

## Verification Strategy (MANDATORY)

> **零人工介入** — 全部验收由 agent 执行。无例外。
> 任何要求「用户手动测试/确认」的验收标准一律禁止。

### Test Decision
- **测试基础设施存在**: NO（全新项目，将在 Task 1 中搭建）
- **自动化测试**: TDD（红-绿-重构）
- **框架**: Vitest（单元 + DOM 测试）+ Playwright（Tauri WebView 中的 UI E2E）
- **TDD 工作流**: 每个核心模块先写失败测试（红）→ 最小实现通过测试（绿）→ 重构

### QA Policy
每个任务必须包含 agent 执行的 QA 场景（详见任务模板）。
证据保存到 `.omo/evidence/task-{N}-{scenario-slug}.{ext}`。

- **求解器/算法模块**: Bash 直接调用 node/bun 执行脚本，对比输出
- **设置/状态层**: Bash 通过 vitest 跑单测断言
- **前端 UI**: Playwright 启动 dev 服务、点击、键盘、断言、截图
- **桌面端 Tauri**: `pnpm tauri dev` 后用 Playwright 连接 WebView 端口

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (启动基础 - 单任务分支起点):
└── Task 1: 项目脚手架 + TDD 基础设施 + 构建配置 [quick]

Wave 2 (基础设施层 - 4 任务并行，均依赖 Wave 1):
├── Task 2: 领域类型与常量模块 [quick]
├── Task 3: 求解器纯算法 + 单测 (TDD) [deep]
├── Task 4: 设置持久化 store + 单测 (TDD) [quick]
└── Task 5: UI 外壳 + 设计 tokens + Tailwind 配置 [visual-engineering]

Wave 3 (核心模块层 - 6 任务并行，依赖 Wave 2):
├── Task 6: 游戏题目生成器 + 单测 (TDD)（依赖 2,3） [deep]
├── Task 7: 求解器 Web Worker 桥（依赖 3） [unspecified-high]
├── Task 8: 求解视图 UI 组件（依赖 2,5,7） [visual-engineering]
├── Task 9: SettingsBar UI 组件（依赖 2,4,5） [visual-engineering]
├── Task 10: 游戏视图 UI 组件（依赖 2,5,6） [visual-engineering]
└── Task 11: 模式切换 Tab 容器（依赖 5,8,9,10） [quick]

Wave 4 (集成与质检 - 3 任务并行/半串行):
├── Task 12: 全局状态钩子 + 端到端数据流（依赖 6,7,8,9,10,11） [deep]
├── Task 13: 边界健壮性与输入验证（依赖 3,8,10） [unspecified-high]
└── Task 14: Playwright E2E 冒烟测试（依赖 12,13） [unspecified-high]

Wave FINAL (验证评审 - 4 任务并行):
├── F1: 计划合规审计 (oracle)
├── F2: 代码质量评审 (unspecified-high)
├── F3: 真实手动 QA (unspecified-high)
└── F4: 范围合规核对 (deep)
→ 汇总结果 → 获用户明确「okay」后才完成

Critical Path: 1 → 3 → 6 → 10 → 11 → 12 → 14 → F1-F4 → user okay
并行加速: 较串行约快 65%
最大并发度: 6 (Wave 3)
```

### Dependency Matrix

| Task | Blocked By | Blocks |
|------|-----------|--------|
| 1 | - | 2,3,4,5 |
| 2 | 1 | 6,8,9,10 |
| 3 | 1 | 6,7,8,13 |
| 4 | 1 | 9 |
| 5 | 1 | 8,9,10,11 |
| 6 | 2,3 | 10,12,13 |
| 7 | 3 | 8,12 |
| 8 | 2,5,7 | 11,12,13 |
| 9 | 2,4,5 | 11,12 |
| 10 | 2,5,6 | 11,12,13 |
| 11 | 5,8,9,10 | 12 |
| 12 | 6,7,8,9,10,11 | 14 |
| 13 | 3,8,10 | 14 |
| 14 | 12,13 | F1-F4 |

### Agent Dispatch Summary

- **Wave 1**: 1 task → T1 → `quick`
- **Wave 2**: 4 tasks → T2 `quick`, T3 `deep`, T4 `quick`, T5 `visual-engineering`
- **Wave 3**: 6 tasks → T6 `deep`, T7 `unspecified-high`, T8-T10 `visual-engineering`, T11 `quick`
- **Wave 4**: 3 tasks → T12 `deep`, T13 `unspecified-high`, T14 `unspecified-high`
- **FINAL**: 4 tasks → F1 `oracle`, F2 `unspecified-high`, F3 `unspecified-high`, F4 `deep`

---

## TODOs

- [ ] 1. 项目脚手架 + TDD 基础设施 + 构建配置

  **What to do**:
  - 在 `K:\xxq\twentyfour-game\` 用 `pnpm create tauri-app@latest` 创建项目，选择 React + TypeScript + Vite 模板
  - 包管理器使用 pnpm（如未安装需提示安装）
  - 安装核心依赖：`react`, `react-dom`, `zustand`, `clsx`, `tailwindcss@^4`, `@radix-ui/react-*`（后续 UI 任务会扩展使用），开发依赖 `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `playwright`, `@playwright/test`, `@vitest/coverage-v8`
  - 配置 `vitest.config.ts`（jsdom 环境、coverage 阈值 90% on `src/solver/*, src/game/*, src/store/*, src/shared/*`）
  - 配置 `tailwind.config.ts` + `src/index.css` 引入 Tailwind
  - 在 `package.json` 添加脚本：`"test": "vitest", "test:e2e": "playwright test", "lint": "eslint .", "typecheck": "tsc --noEmit"`
  - 创建目录骨架：`src/{shared,solver,game,store,ui,hooks,workers}/`、`src/__tests__/`、`tests/e2e/`
  - 配置 ESLint + Prettier（基础规则）
  - 配置 `tauri.conf.json`：`productName: "二十四点"`, `version`, window 大小默认 1000x720，最小 800x600，title "24点计算器"
  - 写一个最简单的测试 `src/__tests__/smoke.test.ts`：`expect(1+1).toBe(2)` 验证测试基础设施可用

  **Must NOT do**:
  - 不要在脚手架阶段写任何业务逻辑
  - 不要配置 CI/GitHub Actions（非项目目标）
  - 不要修改 `K:\xxq` 下其他任何文件

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 脚手架与配置类机械任务，无需复杂业务推理
  - **Skills**: `tailwind-patterns`, `testing-patterns`
    - `tailwind-patterns`: Tailwind v4 CSS-first 配置规范
    - `testing-patterns`: Vitest 测试工厂与结构
  - **Skills Evaluated but Omitted**:
    - `clean-code`: 此阶段无业务代码可清理
    - `react-patterns`: 尚未涉及组件设计

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 1 (single task, blocks all of Wave 2)
  - **Blocks**: Task 2, Task 3, Task 4, Task 5
  - **Blocked By**: None (start immediately)

  **References**:

  **Pattern References**:
  - 无（全新项目，无既有模式）

  **API/Type References**:
  - Tauri 官方脚手架文档: `https://v2.tauri.app/start/create-project/` — create-tauri-app 用法与 React+TS 模板选择
  - Vitest 配置: `https://vitest.dev/config/` — `environment: jsdom`, `coverage.provider: v8`
  - Tailwind v4 配置: `https://tailwindcss.com/docs/installation` — Vite 插件集成方式

  **Test References**:
  - `https://vitest.dev/guide/` — Vitest 基本用法
  - `https://testing-library.com/docs/react-testing-library/intro/` — RTL API

  **External References**:
  - `https://pnpm.io/installation` — pnpm 安装
  - `https://v2.tauri.app/reference/config/` — tauri.conf.json 字段

  **WHY Each Reference Matters**:
  - create-tauri-app 决定项目模板的正确生成方式
  - Vitest 配置决定后续 TDD 的环境是否一致
  - Tailwind v4 的 CSS-first 配置与 v3 大相径庭，必须读官方文档避免错误

  **Acceptance Criteria**:

  **If TDD (tests enabled)**:
  - [ ] `src/__tests__/smoke.test.ts` 已创建
  - [ ] `pnpm test --run` 跑通该 smoke test

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: 项目可成功安装依赖并启动 dev server
    Tool: Bash
    Preconditions: Node.js 已安装、pnpm 可用、K:\xxq\twentyfour-game\ 不存在或为空
    Steps:
      1. 在 K:\xxq\twentyfour-game\ 运行 `pnpm install`，预期 0 错误
      2. 运行 `pnpm test --run`，预期通过 smoke test
      3. 运行 `pnpm typecheck`，预期 0 错误
      4. 运行 `pnpm lint`，预期 0 错误
      5. 运行 `pnpm tauri dev` 后台启动，10 秒内进程不 crash
      6. 关闭进程
    Expected Result: 全部 5 步均通过
    Failure Indicators: 任一步骤返回非 0 退出码或卡死
    Evidence: .omo/evidence/task-1-scaffold-bootstrap.txt (完整命令输出)

  Scenario: 目录骨架与配置齐备
    Tool: Bash
    Preconditions: 步骤 1 已完成
    Steps:
      1. 检查目录存在: src/shared src/solver src/game src/store src/ui src/hooks src/workers src/__tests__ tests/e2e
      2. 检查文件存在: vitest.config.ts tailwind.config.ts src/index.css(含 Tailwind 引入)
      3. 检查 package.json scripts 含 test/test:e2e/lint/typecheck
    Expected Result: 全部存在
    Failure Indicators: 任一缺失
    Evidence: .omo/evidence/task-1-scaffold-structure.txt (目录树输出)
  ```

  **Evidence to Capture**:
  - [ ] task-1-scaffold-bootstrap.txt
  - [ ] task-1-scaffold-structure.txt

  **Commit**: YES
  - Message: `chore: 初始化 Tauri+React+TS 项目脚手架与测试基础设施`
  - Files: All files in K:\xxq\twentyfour-game\
  - Pre-commit: `pnpm test --run`

- [ ] 2. 领域类型与常量模块

  **What to do**:
  - 在 `src/shared/types.ts` 定义全部跨模块共享类型：
    - `NumberCard = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13`（扑克牌 A-K 数字）
    - `OperatorType = 'add' | 'sub' | 'mul' | 'div' | 'pow'`
    - `OperatorToggles = Record<OperatorType, boolean>`
    - `NumberToggles = Record<NumberCard, boolean>`
    - `SolverRequest { numbers: [NumberCard, NumberCard, NumberCard, NumberCard]; operatorToggles: OperatorToggles; timeoutMs?: number; cancelSignal?: CancelSignal }`
    - `Solution { expression: string; displayExpression: string; steps?: string[]; usesOperators: OperatorType[] }`
    - `SolverResult { solutions: Solution[]; timedOut: boolean; truncated: boolean; elapsedMs: number }`
    - `GameRound { id: string; numbers: [NumberCard,NumberCard,NumberCard,NumberCard]; startedAt: number; solvedAt?: number; failed: boolean; failureReason?: 'viewed-answer' | 'wrong-submission'; }`
    - `GameStats { streak: number; perPuzzleMs: number; cumulativeMs: number; currentRound: GameRound | null }`
    - `Settings { operatorToggles: OperatorToggles; numberToggles: NumberToggles }`
    - `CancelSignal = { cancelled: boolean }` 或用 AbortSignal 包装
  - 在 `src/shared/constants.ts` 导出：
    - `OPERATORS: OperatorType[] = ['add','sub','mul','div','pow']`
    - `NUMBER_CARDS: NumberCard[] = [1,2,3,4,5,6,7,8,9,10,11,12,13]`
    - `DEFAULT_OPERATOR_TOGGLES`（全开）
    - `DEFAULT_NUMBER_TOGGLES`（全开）
    - `OPERATOR_SYMBOL = { add: '+', sub: '−', mul: '×', div: '÷', pow: '^' }`
    - `OPERATOR_LABEL = { add: '加', sub: '减', mul: '乘', div: '除', pow: '幂', }`（中文显示名）
    - `MAX_EXPONENT_BASE = 13`、`MAX_EXPONENT_VALUE = 5`、`MAX_INTERMEDIATE = Math.pow(2, 20)`
    - `SOLVER_TIMEOUT_MS = 5000`
    - `GENERATOR_MAX_RETRIES = 100`
    - `TARGET_VALUE = 24`
    - `EPSILON = 1e-6`
  - 在 `src/__tests__/shared.test.ts` 写浅层测试：常量导出存在、默认 toggles 全 true
  - 文件均包含简短 JSDoc 头注释说明用途，禁止过度注释

  **Must NOT do**:
  - 不要在此任务中实现求解器算法、UI、状态管理
  - 不要为单一类型创建单独文件，集中放在 `shared/types.ts` 即可

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 纯类型与常量定义，机械工作
  - **Skills**: `tailwind-patterns`
    - 无直接相关；省略此 skill
  - **Skills**: `clean-code`
    - `clean-code`: 类型定义命名清晰、避免无用类型
  - **Skills Evaluated but Omitted**:
    - `react-patterns`: 无 React 组件
    - `testing-patterns`: 测试极简，不需复杂 factory

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Task 3, 4, 5)
  - **Blocks**: Task 6, Task 8, Task 9, Task 10
  - **Blocked By**: Task 1

  **References**:

  **Pattern References**:
  - 无既有代码模式可参考；项目为全新

  **API/Type References**:
  - TypeScript 类型定义基本语法（无外部库）

  **Test References**:
  - `src/__tests__/smoke.test.ts`（Task 1 生成）— 测试文件命名约定与导入风格

  **External References**:
  - 无

  **WHY Each Reference Matters**:
  - smoke 测试为后续业务的测试写法提供模板，使 Task 2 的测试不会偏离项目风格

  **Acceptance Criteria**:

  **If TDD (tests enabled)**:
  - [ ] `src/__tests__/shared.test.ts` 已创建并通过
  - [ ] `pnpm test src/__tests__/shared.test.ts --run` 全过

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: 类型与常量模块导出齐全
    Tool: Bash
    Preconditions: Task 1 已完成
    Steps:
      1. 在 K:\xxq\twentyfour-game 创建临时脚本 `tmp-check.mjs`，导入 src/shared/constants.ts 全部预期导出
      2. 运行 `node tmp-check.mjs`（用 tsx 或 esbuild）
      3. 验证 DEFAULT_OPERATOR_TOGGLES.pow === true、NUMBER_CARDS.length === 13、MAX_INTERMEDIATE === 2^20、OPERATOR_LABEL.add === '加'
      4. 删除 tmp-check.mjs
    Expected Result: 所有断言通过
    Failure Indicators: 任何导入失败、值不符
    Evidence: .omo/evidence/task-2-types-export.txt

  Scenario: 类型导入在 .ts 项目内可被消费
    Tool: Bash
    Preconditions: 上一步通过
    Steps:
      1. 运行 `pnpm typecheck`
      2. 应输出 0 错误
    Expected Result: typecheck 通过
    Failure Indicators: 报告未定义类型 / 循环引用
    Evidence: .omo/evidence/task-2-typecheck.txt
  ```

  **Evidence to Capture**:
  - [ ] task-2-types-export.txt
  - [ ] task-2-typecheck.txt

  **Commit**: YES
  - Message: `feat(types): 添加领域类型与运算符/牌面常量`
  - Files: `src/shared/types.ts`, `src/shared/constants.ts`, `src/__tests__/shared.test.ts`
  - Pre-commit: `pnpm test src/__tests__/shared.test.ts --run`

- [ ] 3. 求解器纯算法 + 单测 (TDD)

  **What to do**:
  - 在 `src/solver/engine.ts` 实现 `solve(request: SolverRequest): SolverResult` — 纯函数，**禁止任何 React / DOM / Worker 依赖**，方便单测和被 Web Worker 调用
  - 算法策略：递归暴力枚举
    - 对 4 个数字生成所有排列（4! = 24 个，含重复）
    - 对每对相邻数字应用用户启用的运算符（含 + - × ÷ ^）
    - 对每条运算链尝试所有括号结构（5 种 Catalan(3)=5 二叉树形态）
    - 叶子节点为输入数字，内部节点为运算符
  - 求值规则：
    - 中间结果允许非整数（如 8/3）
    - 除法时分母为 0 或 |分母| < EPSILON → 跳过该分支（不抛异常）
    - 减法允许产生负中间值
    - 指数 `a^b`：底数绝对值 ≤ MAX_EXPONENT_BASE(=13)、指数 0..MAX_EXPONENT_VALUE(=5)、中间结果绝对值 ≤ MAX_INTERMEDIATE(=2^20)；超出任意约束剪枝
    - 最终结果用 `Math.abs(result - TARGET_VALUE) < EPSILON` 判定中靶
  - 去重策略（关键）：
    - 每个解先规范化为「结构指纹」字符串：对加法、乘法等满足交换律/结合律的运算，子节点按值排序后拼接
    - 形如 `(a+b)*c` 和 `(b+a)*c` 视为同解 → 仅保留首个
    - `displayExpression` 输出时使用 `OPERATOR_SYMBOL` 中文符号 + 显式括号
  - 取消机制：每次循环开始检查 `request.cancelSignal.cancelled === true` 即提前返回 `SolverResult { solutions: [...已收集], timedOut: false, truncated: true, elapsedMs }`
  - 超时机制：开始时记录 `startMs`，循环间检查 `Date.now() - startMs >= timeoutMs` 即返回 `timedOut: true`
  - TDD：先在 `src/__tests__/solver.test.ts` 写**失败**测试：
    - 给定 [3,3,8,8]、全开运算符，应至少包含 `8/(3-8/3)` 一解
    - 给定 [1,1,1,1]、应返回空 solutions（无解）
    - 给定 [1,2,3,4]、应返回多解、解集合不含结构重复
    - 给定禁用 `pow` 时，解集合中任何 Solution.usesOperators 不含 `pow`
    - 给定禁用 `div` 时，`1/(...)` 类解不应出现
    - 超时参数 timeoutMs=10ms 在指数运算开启 + 输入 [13,13,13,13] 时返回 `timedOut: true`
    - cancelSignal 中途置位，返回 `truncated: true`
    - [2,2,3,3] 应不含溢出分支（如 3^3^3）
    - 中靶判定用 EPSILON：`6*4` 与 `(2+4)*4` 都应被识别为中靶（24）
    - 除零保护：[5,5,5,5] 不应 crash
  - 然后实现 `solve()` 直到全部测试转绿；之后做小重构（如提取 permutation/bracket-shape 子函数）但保持测试绿色

  **Must NOT do**:
  - 不要导入 React / DOM / Worker API
  - 不要使用 `eslint-disable` 关闭类型检查或 any
  - 不要为单一运算符写死代码（应用户 toggles 动态过滤运算符集）
  - 不要输出 `console.log` 调试残留
  - 不要把指数和加减全枚举 999 次 — 用 toggles 控制

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 求解器算法含递归、剪枝、去重逻辑，需要高质量推理
  - **Skills**: `test-driven-development`, `clean-code`
    - `test-driven-development`: TDD 红-绿-重构流程必须遵守
    - `clean-code`: 防止过度抽象与冗余命名
  - **Skills Evaluated but Omitted**:
    - `react-patterns`: 本任务无 UI
    - `tailwind-patterns`: 无样式

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Task 2, 4, 5)
  - **Blocks**: Task 6（生成器依赖求解器）、Task 7（Worker 包装求解器）、Task 8（求解视图调用）、Task 13（边界加固）
  - **Blocked By**: Task 1（项目环境），可以与 Task 2 并行（Task 2 的类型是约定而非硬依赖，可先 stub 测试.Shape）

  **References**:

  **Pattern References**:
  - 无既有项目代码

  **API/Type References**:
  - `src/shared/types.ts` SolverRequest / SolverResult / Solution（Task 2 提供）
  - `src/shared/constants.ts` OPERATORS / TARGET_VALUE / EPSILON / MAX_INTERMEDIATE 等（Task 2 提供）

  **Test References**:
  - `src/__tests__/smoke.test.ts`（Task 1）— 测试套件命名风格
  - `https://vitest.dev/api/` — describe/it/expect API

  **External References**:
  - 24 点暴力枚举算法通用思路：5 种括号形态由卡特兰数 C3 = 5 给出
  - 24 点去重经典思路：交换律/结合律规范化结构指纹
  - `[3,3,8,8]` 经典解 `8 ÷ (3 - 8 ÷ 3) = 24`

  **WHY Each Reference Matters**:
  - 5 种括号二叉树形态是 4 个数字的所有运算结合方式，是算法骨架
  - 指纹去重避免给用户展示 `(1+2)*4+3` 和 `(2+1)*4+3` 这种重复解

  **Acceptance Criteria**:

  **If TDD (tests enabled)**:
  - [ ] `src/__tests__/solver.test.ts` 已创建，初始包含上述所有用例且失败（红）
  - [ ] 实现 `solve()` 后 `pnpm test src/__tests__/solver.test.ts --run` 全过（绿）
  - [ ] 覆盖率：`src/solver/engine.ts` 行覆盖 ≥ 95%

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: 求解经典组合 [3,3,8,8]
    Tool: Bash
    Preconditions: Task 1, 2 完成
    Steps:
      1. 创建 `tmp-solve-check.ts` 调用 solve({ numbers:[3,3,8,8], operatorToggles: DEFAULT_OPERATOR_TOGGLES, timeoutMs: 5000 })
      2. 用 vitest 作为运行器或直接 tsx 执行
      3. 断言 result.solutions 至少包含 displayExpression 等于 "8 ÷ (3 − 8 ÷ 3)" 或等价表达式
      4. 断言 result.timedOut === false
    Expected Result: 至少有解且不超时
    Failure Indicators: solutions 为空 / 未包含预期解 / 抛异常
    Evidence: .omo/evidence/task-3-solve-3388.txt

  Scenario: 无解输入 [1,1,1,1]
    Tool: Bash
    Preconditions: 同上
    Steps:
      1. 调用 solve({ numbers:[1,1,1,1], operatorToggles: DEFAULT_OPERATOR_TOGGLES, timeoutMs: 5000 })
      2. 断言 result.solutions.length === 0
      3. 断言 result.timedOut === false
    Expected Result: 返回空解集，不超时
    Failure Indicators: 报错 / 找到虚构解 / 超时
    Evidence: .omo/evidence/task-3-solve-1111.txt

  Scenario: 解集合无结构重复
    Tool: Bash
    Preconditions: 同上
    Steps:
      1. 输入 [1,2,3,4]
      2. 对 result.solutions 提取 displayExpression 后做规一化（移除空格、按 OPERATOR_SYMBOL）
      3. 应无任何两个 displayExpression 满足「同结构指纹」
    Expected Result: 去重生效，无重复
    Failure Indicators: 出现 (a+b)*c 与 (b+a)*c 同时存在
    Evidence: .omo/evidence/task-3-dedup.txt

  Scenario: 指数剪枝防爆炸（边界用例）
    Tool: Bash
    Preconditions: 同上
    Steps:
      1. 输入 [13,13,13,13]、全开运算符
      2. 计时调用耗时
      3. 断言 elapsedMs < 5000，result.timedOut === false 或 true 二选一均可，但 elapsedMs 必须 < 5000 + 200ms 容差
    Expected Result: 不卡死，单调用快速返回
    Failure Indicators: 进程卡死 > 6 秒 / 中间值 Overflow 报错
    Evidence: .omo/evidence/task-3-bounds.txt

  Scenario: 取消信号生效（边界用例）
    Tool: Bash
    Preconditions: 同上
    Steps:
      1. 输入 [13,13,13,13]、timeoutMs 极大值
      2. 调用 solve 之前先设置 cancelSignal.cancelled = true（同步测试）
      3. 断言 result.truncated === true，且 elapsedMs < 50ms
    Expected Result: 立即返回 truncated
    Failure Indicators: 仍执行完整搜索 / 程序卡死
    Evidence: .omo/evidence/task-3-cancel.txt
  ```

  **Evidence to Capture**:
  - [ ] task-3-solve-3388.txt
  - [ ] task-3-solve-1111.txt
  - [ ] task-3-dedup.txt
  - [ ] task-3-bounds.txt
  - [ ] task-3-cancel.txt

  **Commit**: YES
  - Message: `feat(solver): 实现 24 点求解器核心算法（含 TDD 测试）`
  - Files: `src/solver/engine.ts`, `src/__tests__/solver.test.ts`
  - Pre-commit: `pnpm test src/__tests__/solver.test.ts --run`

- [ ] 4. 设置持久化 store + 单测 (TDD)

  **What to do**:
  - 在 `src/store/settings.ts` 实现设置持久化：
    - 使用 `zustand` 配合 `persist` 中间件，存储到 `localStorage`
    - **Schema**: `Settings = { operatorToggles: OperatorToggles; numberToggles: NumberToggles }`
    - 默认值用 `DEFAULT_OPERATOR_TOGGLES`、`DEFAULT_NUMBER_TOGGLES`（Task 2 常量）
    - API: `useSettings()` 返回 `{ settings, setOperatorToggle(op, val), setNumberToggle(num, val), resetToDefaults() }`
    - 加载时 schema 校验：任一 toggle 缺失或类型不符 → 回退该字段默认值；如全部损坏 → 回退整体默认
    - 写入前进行相同校验保证不写入脏数据
    - 使用非 null key `twf-settings-v1`
  - TDD：先在 `src/__tests__/settings.test.ts` 写**失败**测试：
    - 创建 store 后，operatorToggles 应等于 DEFAULT_OPERATOR_TOGGLES
    - 调用 `setOperatorToggle('pow', false)` 后，operatorToggles.pow === false，其他保持
    - 调用 `setNumberToggle(11, false)` 后，numberToggles[11] === false
    - 调用 `resetToDefaults()` 后，全部回到默认 true
    - mock localStorage 在已存坏数据（如 `{}`、`{operatorToggles: null}`、非 JSON）情形下应回退默认
    - mock localStorage 在合法数据下应正确加载
    - 任意 setOperatorToggle/setNumberToggle 调用后持久化的 localStorage 数据应为合法 JSON
  - 然后实现至全绿，最后小重构

  **Must NOT do**:
  - 不要使用 Tauri 强依赖的 store API（仅用浏览器 localStorage，简化测试与可移植）
  - 不要把游戏临时状态（streak、timer）也持久化，仅 settings
  - 不要在 store 中放入任何业务算法
  - 不要使用 `<any>`、`as any`

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 状态层薄、套路化，无复杂推理
  - **Skills**: `test-driven-development`, `react-patterns`
    - `test-driven-development`: TDD 流程
    - `react-patterns`: Zustand 用法应符合 React hooks 模式
  - **Skills Evaluated but Omitted**:
    - `tailwind-patterns`: 此任务无样式

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Task 2, 3, 5)
  - **Blocks**: Task 9（SettingsBar 组件依赖此 store）
  - **Blocked By**: Task 1

  **References**:

  **Pattern References**:
  - 无既有项目代码

  **API/Type References**:
  - `src/shared/types.ts` Settings / OperatorToggles / NumberToggles / OperatorType / NumberCard（Task 2 提供）
  - `src/shared/constants.ts` DEFAULT_OPERATOR_TOGGLES / DEFAULT_NUMBER_TOGGLES 等

  **Test References**:
  - `src/__tests__/solver.test.ts`（Task 3）— TDD 命名风格
  - `https://docs.pmnd.rs/zustand/guides/typescript` — zustand + TypeScript
  - `https://docs.pmnd.rs/zustand/integrations/persist-localstorage` — persist 中间件

  **External References**:
  - `localStorage` API: `https://developer.mozilla.org/en/docs/Web/API/Window/localStorage`
  - mock localStorage 用 vi.spyOn 或 jsdom

  **WHY Each Reference Matters**:
  - persist 中间件配置正确才能跨调用持久化
  - schema 回退策略保证文件损坏不阻断用户

  **Acceptance Criteria**:

  **If TDD (tests enabled)**:
  - [ ] `src/__tests__/settings.test.ts` 已创建且初始失败
  - [ ] 实现 `useSettings()` 后 `pnpm test src/__tests__/settings.test.ts --run` 全过
  - [ ] 覆盖率 `src/store/settings.ts` 行覆盖 ≥ 95%（含错误分支）

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: 设置正确持久化跨实例
    Tool: Bash
    Preconditions: Task 1 完成
    Steps:
      1. 创建 `tmp-settings-check.ts`，require settings 模块，调用 setOperatorToggle('pow', false)
      2. 清空 zustand 内部缓存（或重启运行时），重新 require
      3. 断言 localStorage.getItem('twf-settings-v1') 包含 operatorToggles.pow === false
      4. 再次 require settings 后 operatorToggles.pow === false
    Expected Result: 设置持久化生效
    Failure Indicators: 重载后值丢失
    Evidence: .omo/evidence/task-4-persist.txt

  Scenario: 损坏数据自动回退默认（错误恢复用例）
    Tool: Bash
    Preconditions: 同上
    Steps:
      1. 手动写 localStorage.setItem('twf-settings-v1', '###raw%%%')
      2. require settings 并访问 useSettings.getState()
      3. 断言 settings.operatorToggles === DEFAULT_OPERATOR_TOGGLES（全 true）
      4. 再设置 localStorage.setItem('twf-settings-v1', JSON.stringify({ operatorToggles: null }))
      5. require 后断言 operatorToggles === DEFAULT_OPERATOR_TOGGLES
    Expected Result: 两种坏数据情形都自动回退
    Failure Indicators: 抛错 / 蓝屏 / 返回 null
    Evidence: .omo/evidence/task-4-corruption-fallback.txt
  ```

  **Evidence to Capture**:
  - [ ] task-4-persist.txt
  - [ ] task-4-corruption-fallback.txt

  **Commit**: YES
  - Message: `feat(store): 实现设置持久化 store（含 TDD 测试）`
  - Files: `src/store/settings.ts`, `src/__tests__/settings.test.ts`
  - Pre-commit: `pnpm test src/__tests__/settings.test.ts --run`

- [ ] 5. UI 外壳 + 设计 tokens + Tailwind 配置

  **What to do**:
  - 在 `src/ui/Layout.tsx` 实现应用外壳：
    - 顶部 Header 含应用标题「24点」、轻量副标「求解 + 挑战」
    - 主体区域 `<main>` 接受 children（后续 Tabs 内容填充）
    - Footer 极简版权或留空
  - 在 `src/ui/App.tsx` 做最小外壳渲染（仅 Layout + 占位内容，Tabs 留给 Task 11）
  - 在 `src/index.css` 定义 design tokens（用 Tailwind v4 `@theme` CSS-first 写法，不要 tailwind.config.js JS 写法除非必要）：
    - 色彩：中性灰背景 `--color-bg`、卡片白底 `--color-surface`、主文字 `--color-fg`、辅助文字 `--color-muted`、品牌色 `--color-brand`（柔和的茶色或蓝），禁用态 `--color-disabled`
    - 间距：4/8/12/16/24/32px scale
    - 圆角：sm/md/lg
    - 字体：使用系统中文字体栈 `system-ui, "PingFang SC", "Microsoft YaHei", sans-serif`
    - 阴影：subtle-card 阴影
  - 在 `tailwind.config.ts` 中扩展配置（如 Tailwind v4 需要的话）
  - 设计语言：现代极简，普通卡片风、无动效，无 tailwind plugin
  - 在 `src/__tests__/ui/Layout.test.tsx` 写最小渲染测试（rtl render + 检查标题文字「24点」存在）
  - 视觉上要为简体中文优化（行高 1.6、字符间距正常）

  **Must NOT do**:
  - 不要在此任务实现 Tabs / 时下任何具体视图，仅壳
  - 不要堆砌 Tailwind 工具类，保留 design tokens 的语义化使用
  - 不要添加任何动画或过渡（除 hover 的高亮）
  - 不要用任何 React 复杂状态库；Layout 拿 props

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: UI 外壳与设计令牌属于前端视觉与工程范围
  - **Skills**: `tailwind-patterns`, `react-patterns`
    - `tailwind-patterns`: Tailwind v4 CSS-first 配置
    - `react-patterns`: React 组件设计原则
  - **Skills Evaluated but Omitted**:
    - `test-driven-development`: UI 外壳逻辑极少，TDD 收益低

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Task 2, 3, 4)
  - **Blocks**: Task 8, Task 9, Task 10, Task 11（所有 UI 组件依赖此前缀壳与 tokens）
  - **Blocked By**: Task 1

  **References**:

  **Pattern References**:
  - `src/App.tsx`（Task 1 脚手架生成）— React 应用入口

  **API/Type References**:
  - Tailwind v4 文档 `https://tailwindcss.com/` — v4 设计令牌语法
  - `src/__tests__/smoke.test.ts`（Task 1）— 测试基础

  **Test References**:
  - `https://testing-library.com/docs/react-testing-library/example-intro` — RTL render 用法

  **External References**:
  - 中文字体栈标准：`system-ui, "PingFang SC", "Microsoft YaHei"`

  **WHY Each Reference Matters**:
  - Tailwind v4 与 v3 配置语法差异大，必须读官方文档
  - 中文字体栈影响整体观感

  **Acceptance Criteria**:

  **If TDD (tests enabled)**:
  - [ ] `src/__tests__/ui/Layout.test.tsx` 已创建并绿色
  - [ ] `pnpm test src/__tests__/ui/Layout.test.tsx --run` 全过

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: 应用外壳渲染含基本元素
    Tool: Bash (Playwright via @playwright/test)
    Preconditions: Task 1 完成
    Steps:
      1. 启动 `pnpm dev`（纯 vite，不启动 tauri 窗口便于 headless 测试）
      2. Playwright 打开 http://localhost:1420（Vite 默认端口）
      3. 断言标题元素含文字 '24点'
      4. 断言 main 区域渲染
      5. 截图保存
    Expected Result: 页面加载正常、标题显示「24点」
    Failure Indicators: 元素未找到 / 渲染崩溃
    Evidence: .omo/evidence/task-5-layout-render.png

  Scenario: 中文渲染不出现乱码（CJK 与排版验证）
    Tool: Bash (Playwright)
    Preconditions: 同上
    Steps:
      1. 同上场景完成后截图
      2. 检查截图含可识别中文字（用 OCR 视觉断言不可行；改为对 .tsx 文件读出文字「24点」、Playwright 断言 textcontent）
    Expected Result: textcontent 含 '24点'
    Failure Indicators: 字体回退失败 / 显示豆腐块
    Evidence: .omo/evidence/task-5-chinese-text.txt
  ```

  **Evidence to Capture**:
  - [ ] task-5-layout-render.png
  - [ ] task-5-chinese-text.txt

  **Commit**: YES
  - Message: `feat(ui): 搭建应用外壳与设计令牌`
  - Files: `src/ui/App.tsx`, `src/ui/Layout.tsx`, `src/index.css`, `tailwind.config.ts`, `src/__tests__/ui/Layout.test.tsx`
  - Pre-commit: `pnpm test src/__tests__/ui/ --run`

- [ ] 6. 游戏题目生成器 + 单测 (TDD)

  **What to do**:
  - 在 `src/game/generator.ts` 实现 `generatePuzzle(settings: Settings): GeneratedPuzzle | null`
    - 返回类型 `GeneratedPuzzle = { numbers: [NumberCard,NumberCard,NumberCard,NumberCard] }`
    - 流程：
      1. 从启用数字列表中随机抽 4 张（可重复，模拟扑克单副列举）
      2. 调用 `solve({ numbers, operatorToggles: settings.operatorToggles, timeoutMs: 2000 })`
      3. 若 `result.solutions.length >= 1` 则返回该 numbers
      4. 否则重试，最多 `GENERATOR_MAX_RETRIES(=100)` 次
      5. 100 次仍无解，返回 `null`
    - 随机源使用 `Math.random`（可后续扩展为注入 random 函数便于测试）
    - 通过可选第二参数 `randomFn?: () => number = Math.random` 注入 mock，便于单测确定性
  - TDD：在 `src/__tests__/generator.test.ts` 写**失败**测试：
    - 默认全开运算符/数字时，多次调用应返回非 null 结果
    - 注入确定性 `randomFn` 后，结果应稳定可预测（便于断言）
    - 全禁用运算符（settings.operatorToggles 全 false）→ 返回 null（求解器永远无解，重试耗尽）
    - 仅启用 1 个数字（如 numberToggles 仅 [1:true]）→ 输入数字全部为 1 → 必无解 → 返回 null
    - 大量蒙特卡洛：1000 次默认生成所有题目回放给求解器确认确实有解
    - 性能：100 次默认生成总耗时 < 5 秒

  **Must NOT do**:
  - 不要把题目生成与 UI 逻辑耦合
  - 不要持久化题目历史（无排行榜/历史记录需求）
  - 不要使用 `crypto` 模块（标准 Math.random 即可）

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 需要协调求解器、概率、单测设计
  - **Skills**: `test-driven-development`
  - **Skills Evaluated but Omitted**:
    - `react-patterns`：无 UI

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Task 7, 8, 9, 10, 11)
  - **Blocks**: Task 10（游戏视图依赖）, Task 12（集成依赖）
  - **Blocked By**: Task 2, Task 3

  **References**:

  **API/Type References**:
  - `src/shared/types.ts` Settings / NumberCard
  - `src/shared/constants.ts` NUMBER_CARDS / DEFAULT_NUMBER_TOGGLES / GENERATOR_MAX_RETRIES
  - `src/solver/engine.ts` solve（Task 3）

  **Test References**:
  - `src/__tests__/solver.test.ts` — 同算法层测试风格

  **External References**:
  - 无特殊依赖

  **WHY Each Reference Matters**:
  - 生成的题必须依赖求解器作为有解性预言机，这是 Solvable 保证的核心

  **Acceptance Criteria**:

  **If TDD (tests enabled)**:
  - [ ] `src/__tests__/generator.test.ts` 已创建并初始失败
  - [ ] 实现 generatePuzzle 后 `pnpm test src/__tests__/generator.test.ts --run` 全过
  - [ ] 覆盖率 `src/game/generator.ts` ≥ 95%

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: 默认设置可生成有解题目
    Tool: Bash
    Preconditions: Task 2, 3 完成
    Steps:
      1. 创建临时脚本 import { generatePuzzle } 并 import DEFAULT settings
      2. for i in 0..49：puzzle = generatePuzzle(defaultSettings)
      3. 对每个 puzzle.numbers 调 solve 验证 solutions.length >= 1
      4. 所有 50 次均应有解
    Expected Result: 50/50 有解
    Failure Indicators: 任一 puzzle 对应 solve 返回 0 解 / 抛错 / 返 null
    Evidence: .omo/evidence/task-6-solvable-output.txt

  Scenario: 退化为无解场景时返回 null 而非卡死（边界用例）
    Tool: Bash
    Preconditions: 同上
    Steps:
      1. 构造 settings = { operatorToggles: 全 false, numberToggles: 全 true }
      2. 调 generatePuzzle(settings) 100 次重试无解
      3. 断言返回 null
      4. 测计时，< 1 秒
    Expected Result: 100 次重试均无解，返回 null
    Failure Indicators: 抛错 / 死循环 / 非 null 返回
    Evidence: .omo/evidence/task-6-null-fallback.txt

  Scenario: 注入确定性 randomFn 后结果稳定
    Tool: Bash
    Preconditions: 同上
    Steps:
      1. randomFn = () => 0.0 // 总返回第一个数字 1
      2. 调 generatePuzzle(defaultSettings, randomFn)
      3. 应返回 numbers: [1,1,1,1]（无解）→ 100 次循环均无解 → null
    Expected Result: randomFn=0 时输入总为 [1,1,1,1]，求解器无解（除全随机选择 4 数字排序）
    Failure Indicators: 与预期不符（注意：实现细节确认）
    Evidence: .omo/evidence/task-6-deterministic.txt
  ```

  **Evidence to Capture**:
  - [ ] task-6-solvable-output.txt
  - [ ] task-6-null-fallback.txt
  - [ ] task-6-deterministic.txt

  **Commit**: YES
  - Message: `feat(game): 实现可解性保证的题目生成器（含 TDD 测试）`
  - Files: `src/game/generator.ts`, `src/__tests__/generator.test.ts`
  - Pre-commit: `pnpm test src/__tests__/generator.test.ts --run`

- [ ] 7. 求解器 Web Worker 桥

  **What to do**:
  - 在 `src/workers/solver.worker.ts` 实现 Web Worker：
    - 入口：`self.onmessage = (e: MessageEvent<SolverRequest & { channelId: string }>)`
    - 内部 import `solve` from `../solver/engine`
    - 调用 solve，执行过程中定期检查 cancelSignal，超时/取消时提前返回
    - 完成后 `postMessage({ channelId, result })`
  - 在 `src/hooks/useSolver.ts` 实现 React hook `useSolver()` 返回：
    - `{ solveAsync, cancel, isSolving, lastResult, lastError }`
    - `solveAsync(request)` → 创建 Worker，发送请求，返回 Promise
    - 内部维护 `workerRef`，可被 `cancel()` 调用 terminate
    - 多次调用 solveAsync 时取消上一次未完成的请求
  - 在 `src/workers/solver.worker.type.ts` 抽出 worker 输入/输出 TS 类型（与 solver 主类型复用）
  - 在 Vite 中：Web Worker 自动支持 `new Worker(new URL('./solver.worker.ts', import.meta.url), { type: 'module' })`
  - 在单测中可以 mock 整个 hook 或直接对 worker 文件做集成测试

  **Must NOT do**:
  - 不要把 UI 状态耦合进 worker
  - 不要在 worker 中访问 DOM / window
  - 不要 silently swallow error；任何异常都应通过 postMessage 反馈到 main thread

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: Web Worker 与 React hook 集成需要经验，但路线清晰
  - **Skills**: `react-patterns`
  - **Skills Evaluated but Omitted**:
    - `test-driven-development`: Worker 测试复杂度高，集成测试放 Task 14

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Task 6, 8, 9, 10, 11)
  - **Blocks**: Task 8（求解视图调用）, Task 12（集成）
  - **Blocked By**: Task 3

  **References**:

  **API/Type References**:
  - `src/solver/engine.ts` solve
  - `src/shared/types.ts` SolverRequest / SolverResult
  - Vite Web Worker 文档 `https://vitejs.dev/guide/features.html#web-workers`

  **Test References**:
  - 不强制 TDD 覆盖（worker hook 集成测试在 Task 14 由 Playwright 触发）

  **External References**:
  - https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers

  **WHY Each Reference Matters**:
  - Vite 提供原生 Web Worker 集成，避免 webpack worker-loader 等过时路径

  **Acceptance Criteria**:

  **If TDD (tests enabled)**:
  - [ ] useSolver hook 单测：mock `Worker` 构造，断言 solveAsync 触发 postMessage；返回 Promise resolve 后 lastResult 设置

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: Worker 异步求解不阻塞主线程
    Tool: Bash (Playwright headed)
    Preconditions: Task 3 完成
    Steps:
      1. 启动 dev server
      2. 暂用 `window.useSolver` 暴露测试钩子（仅 dev 环境）
      3. await useSolver().solveAsync({numbers: [13,13,13,13], operatorToggles: DEFAULT, timeoutMs: 5000})
      4. 同时主线程 requestAnimationFrame 计数应继续推进（≥3 帧）
    Expected Result: 主线程不冻结
    Failure Indicators: 主线程同步阻塞
    Evidence: .omo/evidence/task-7-nonblocking.txt

  Scenario: 取消正在进行的求解
    Tool: Bash (Playwright)
    Preconditions: 同上
    Steps:
      1. 启动 solveAsync，并立即 cancel()
      2. Promise 应不 resolve（或 resolve 一个 truncated 结果）
      3. UI 应可立即开启下一次求解
    Expected Result: 取消生效
    Evidence: .omo/evidence/task-7-cancel.txt

  Scenario: 异常路径反馈不静默吞噬
    Tool: Bash
    Preconditions: 同上
    Steps:
      1. hook 内断言当 worker 抛出（人为构造 malformed request）后 lastError 非 null
    Expected Result: 错误传播到调用方
    Evidence: .omo/evidence/task-7-error-propagation.txt
  ```

  **Evidence to Capture**:
  - [ ] task-7-nonblocking.txt
  - [ ] task-7-cancel.txt
  - [ ] task-7-error-propagation.txt

  **Commit**: YES
  - Message: `feat(solver): 添加 Web Worker 桥避免阻塞 UI`
  - Files: `src/workers/solver.worker.ts`, `src/hooks/useSolver.ts`, `src/workers/solver.worker.type.ts`
  - Pre-commit: `pnpm typecheck`

- [ ] 8. 求解视图 UI 组件

  **What to do**:
  - 在 `src/ui/solver/SolverView.tsx` 实现求解主视图（仅 UI 与状态桥接，不直接 import engine）

  - 组成子组件：
    - `NumberInputBar.tsx`: 4 个数字输入框 + 校验「1..13 整数」，每个框限一位数字或两位（10-13）；支持键盘 Enter 触发求解
    - `CardPickArea.tsx`: 灰底文字「点击选牌」，渲染当前启用数字集合（来自 Settings store），点击在输入框写入对应位置；与 NumberInputBar 共享状态
    - `SolveButton.tsx`: 「求解」按钮，disabled 当输入不足 4 个；按下调用 useSolver().solveAsync
    - `CancelSolveButton.tsx`: 长任务「取消」按钮，触发 cancel()
    - `SolutionsPanel.tsx`:
      - 状态「无解」展示文字「无解」+ 灰色卡
      - 状态「求解中」展示 spinner + 「正在思考…」+ 取消按钮
      - 状态「已求解」展示：默认仅第一行解（大号等宽字体）+ 「展开全部 N 个」按钮
      - 「展开全部」后展示所有 dedup 后的 displayExpression 列表，每行使用 OPERATOR_LABEL 与显式括号
      - 「收起」回到一个解
    - 状态「超时」展示「求解超时（5s）」+ 「请减少运算符或更换数字」
  - SolverView 整体职责：
    - 读取 useSettings() 获取当前 operatorToggles（决定 CardPickArea 渲染的可用数字与显示的运算符提示）
    - 维护本地状态：输入数字数组、solutions、loading、expanded
    - 调用 useSolver().solveAsync/ cancel
  - 顶部展示当前启用的运算符徽标（OPERATOR_LABEL）作为提示

  - 渲染要求：使用 Task 5 的 design tokens 而非裸 Tailwind 类，组件间留 16-24px 间距

  - 写阵 `src/__tests__/ui/SolverView.test.tsx`：
    - 输入 4 个数字后 SolveButton 可点
    - 少于 4 个时按钮 disabled
    - 输入框接受 1-13；输入 14 显示校验错误
    - solveAsync mock 返回 2 解后 SolutionsPanel 默认展示 1 个、点击展开后看到 2 个

  **Must NOT do**:
  - 不要直接 import `solve()` 引擎，所有求解通过 useSolver
  - 不要在 UI 层做 dedup（应由 engine 完成）
  - 不要硬编码运算符名单（用 OPERATORS 常量）

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: React UI 视图任务，需配合设计 tokens 与 hook 设计
  - **Skills**: `react-patterns`, `tailwind-patterns`
  - **Skills Evaluated but Omitted**:
    - `test-driven-development`: 部分 RTL 单测仍按 TDD 流程（涉及按钮与展开）

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Task 6, 7, 9, 10, 11)
  - **Blocks**: Task 11（Tabs 容器需要 SolverView）、Task 12、Task 13
  - **Blocked By**: Task 2, 5, 7

  **References**:

  **Pattern References**:
  - `src/ui/Layout.tsx` — Tailwind class 风格与 tokens 用法
  - `src/__tests__/ui/Layout.test.tsx` — RTL 测试风格

  **API/Type References**:
  - `src/shared/types.ts` SolverResult / Solution / NumberCard
  - `src/shared/constants.ts` OPERATOR_LABEL / OPERATOR_SYMBOL / NUMBER_CARDS
  - `src/hooks/useSolver.ts` 返回的 solveAsync/cancel API
  - `src/store/settings.ts` useSettings() API

  **Test References**:
  - RTL + jsdom：`https://testing-library.com/docs/queries/about/`

  **External References**:
  - 无

  **WHY Each Reference Matters**:
  - 通过 hooks 而非直接调 engine，确保 UI 与求解器解耦

  **Acceptance Criteria**:

  **If TDD (tests enabled)**:
  - [ ] `src/__tests__/ui/SolverView.test.tsx` 已创建并通过
  - [ ] 各子组件如有 plaatselijke 测试也通过

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: 输入 4 个有效数字并点击求解得到结果
    Tool: Playwright
    Preconditions: dev server 启动
    Steps:
      1. 导航到 Solver 页面（或临时将 SolverView 直接渲染用于测试）
      2. 在 4 个 input 中分别键入 3,3,8,8
      3. 点击「求解」按钮
      4. 等待 SolutionsPanel 出现，应含文本「8 ÷ (3 − 8 ÷ 3)」或等价表达式
      5. 点击「展开全部」后应看到更多解
      6. 截图
    Expected Result: 见到解 / 可展开
    Failure Indicators: 无输出 / 抛错 / 展开后仍只 1 个
    Evidence: .omo/evidence/task-8-solve-flow.png + .omo/evidence/task-8-solve-flow.txt

  Scenario: 输入校验拒绝非法数字
    Tool: Playwright
    Preconditions: 同上
    Steps:
      1. 输入 0、14、99 等越界数字
      2. 应显示文字「请输入 1-13 之间的数字」或类似
      3. SolveButton 应保持 disabled
    Expected Result: 校验生效
    Failure Indicators: 无错误提示 / 按钮可点
    Evidence: .omo/evidence/task-8-input-validation.png

  Scenario: 无解情形显示无解
    Tool: Playwright
    Preconditions: 同上
    Steps:
      1. 输入 1,1,1,1
      2. 点击求解
      3. SolutionsPanel 应显示「无解」
    Expected Result: 显示「无解」
    Failure Indicators: 显示空 / Spinner 卡死
    Evidence: .omo/evidence/task-8-no-solution.png

  Scenario: 取消正在求解的长任务（边界用例）
    Tool: Playwright
    Preconditions: 同上
    Steps:
      1. 输入 13,13,13,13，启用指数运算符
      2. 点击求解后立即点击「取消」
      3. UI 应回到空闲态，允许重新求解
      4. Spinner 不再显示
    Expected Result: 取消生效
    Failure Indicators: Spinner 仍旋转 / 「求解」按钮仍 disabled
    Evidence: .omo/evidence/task-8-cancel.png

  Scenario: 选牌（CardPickArea）填入输入框
    Tool: Playwright
    Preconditions: 同上
    Steps:
      1. 点击数字 3、3、8、8 张牌（按显示顺序）
      2. 4 个输入框依次填入 3,3,8,8
      3. SolveButton 变为可点
    Expected Result: 选牌与手输同步
    Failure Indicators: 双输入状态不同步
    Evidence: .omo/evidence/task-8-card-pick.png
  ```

  **Evidence to Capture**:
  - [ ] task-8-solve-flow.png + .txt
  - [ ] task-8-input-validation.png
  - [ ] task-8-no-solution.png
  - [ ] task-8-cancel.png
  - [ ] task-8-card-pick.png

  **Commit**: YES
  - Message: `feat(ui): 实现求解视图（数字输入 + 选牌 + 解展示）`
  - Files: `src/ui/solver/SolverView.tsx`, `src/ui/solver/NumberInputBar.tsx`, `src/ui/solver/CardPickArea.tsx`, `src/ui/solver/SolveButton.tsx`, `src/ui/solver/CancelSolveButton.tsx`, `src/ui/solver/SolutionsPanel.tsx`, `src/__tests__/ui/SolverView.test.tsx`
  - Pre-commit: `pnpm test src/__tests__/ui/SolverView.test.tsx --run`

- [ ] 9. SettingsBar UI 组件

  **What to do**:
  - 在 `src/ui/settings/SettingsBar.tsx` 实现可勾选设置面板
  - 子组件：
    - `OperatorToggles.tsx`: 渲染 5 个运算符勾选框（用 OPERATOR_LABEL 显示「加/减/乘/除/幂」），勾选状态来自 `useSettings().settings.operatorToggles`，点击触发 `setOperatorToggle(op, !val)`
    - `NumberToggles.tsx`: 渲染 13 个数字勾选框（1-13），以扑克标识（1=A、11=J、12=Q、13=K）作为视觉昇级；勾选状态来自 `useSettings().settings.numberToggles`，点击触发 `setNumberToggle(num, !val)`
    - `ResetDefaultsButton.tsx`: 「恢复默认」按钮，触发 `resetToDefaults()`
  - 视觉以 inline-flex 横向布局，行高 1.6，与 Tailwind tokens
  - 单测 `src/__tests__/ui/SettingsBar.test.tsx`：
    - mock useSettings，渲染 SettingsBar 后断言 18 个 checkbox 全部为 checked（默认全开）
    - 取消勾选「幂」时调用 mock setOperatorToggle('pow', false)
    - 取消勾选「11」时调用 mock setNumberToggle(11, false)
    - 点击「恢复默认」时调用 mock resetToDefaults()
    - 全部禁用运算符时，「幂」标签显示但勾选框 disabled？非 disabled，可重新启用

  **Must NOT do**:
  - 不要把 SettingsBar 与求解/游戏列表联动；仅作 view layer
  - 不要持久化数据在这里（store 已处理）
  - 不要为开关自定义样式（用 Radix UI Checkbox 或原生 input）
  - 不要使用受控循环：勾选 → setState → 重新渲染不要回头改 status

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 表单型 UI
  - **Skills**: `react-patterns`, `tailwind-patterns`

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Task 6, 7, 8, 10, 11)
  - **Blocks**: Task 11, Task 12
  - **Blocked By**: Task 2, 4, 5

  **References**:

  **API/Type References**:
  - `src/store/settings.ts` useSettings
  - `src/shared/constants.ts` OPERATOR_LABEL / NUMBER_CARDS / DEFAULT_*
  - `src/shared/types.ts` OperatorType / NumberCard

  **Test References**:
  - `src/__tests__/settings.test.ts` — store 单测范例
  - RTL 文档

  **Acceptance Criteria**:

  - [ ] `src/__tests__/ui/SettingsBar.test.tsx` 已创建并通过
  - [ ] 单测覆盖所有交互

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: 关闭并重新启用运算符反映到 store
    Tool: Playwright
    Preconditions: Task 4, 5 完成
    Steps:
      1. 启动 dev server
      2. 在 SettingsBar 中取消勾选「幂」
      3. 刷新页面
      4. 「幂」应仍为取消状态（持久化生效）
      5. 重新勾选「幂」
      6. 刷新页面
      7. 「幂」应为勾选
    Expected Result: 设置勾选持久化跨刷新保留
    Failure Indicators: 刷新后丢失状态
    Evidence: .omo/evidence/task-9-toggle-persist.png

  Scenario: 取消勾选 J/Q/K 后游戏视图不再出现这些数字
    Tool: Playwright
    Preconditions: Task 10 至少占位完成或本场景由 F3 集成验证（本 task 仅断да 写入 store）
    Steps:
      1. 取消勾选 11/12/13
      2. 调 useSettings.getState().settings.numberToggles[11] === false 等断言写入
    Expected Result: store 字段成事更
    Failure Indicators: 未更新
    Evidence: .omo/evidence/task-9-number-toggles.txt

  Scenario: 恢复默认一键重置
    Tool: Playwright
    Preconditions: 同上
    Steps:
      1. 取消若干勾选项
      2. 点击「恢复默认」
      3. 所有 18 个 checkbox 均应为勾选状态
    Expected Result: 恢复默认生效
    Evidence: .omo/evidence/task-9-reset-defaults.png

  Scenario: 损坏 localStorage 下 SettingsBar 渲染不崩（错误恢复）
    Tool: Playwright + Bash
    Preconditions: 同上
    Steps:
      1. 在浏览器控制台运行 localStorage.setItem('twf-settings-v1', '###raw%%%')
      2. 刷新
      3. SettingsBar 应显示全部默认勾选，不崩
    Expected Result: 自动回退默认值
    Failure Indicators: React 崩溃 / 空白屏
    Evidence: .omo/evidence/task-9-corruption-recovery.png
  ```

  **Evidence to Capture**:
  - [ ] task-9-toggle-persist.png
  - [ ] task-9-number-toggles.txt
  - [ ] task-9-reset-defaults.png
  - [ ] task-9-corruption-recovery.png

  **Commit**: YES
  - Message: `feat(ui): 实现 SettingsBar 运算符/数字可勾选面板`
  - Files: `src/ui/settings/SettingsBar.tsx`, `src/ui/settings/OperatorToggles.tsx`, `src/ui/settings/NumberToggles.tsx`, `src/ui/settings/ResetDefaultsButton.tsx`, `src/__tests__/ui/SettingsBar.test.tsx`
  - Pre-commit: `pnpm test src/__tests__/ui/SettingsBar.test.tsx --run`

- [ ] 10. 游戏视图 UI 组件

  **What to do**:
  - 在 `src/ui/game/GameView.tsx` 实现游戏主视图
  - 子组件：
    - `GameTimer.tsx`: 两行数字显示「本题 00:32」「总计 12:05」；受 prop 控制，不自己维护 setInterval — 通过 useGame 与 reducer 维护
    - `StreakCounter.tsx`: 大字显示「连胜 7」，灰色当 streak == 0
    - `GameCards.tsx`: 4 张卡牌视觉（扑克样式，左上角 A/J/Q/K 字符），渲染当前 numbers
    - `GameExpressionInput.tsx`: 答案输入框，用户用键盘或数字按钮构造完整表达式（含运算符与括号）；显示当前输入串；支持 Backspace;Enter 提交
    - `SubmitAnswerButton.tsx`: 「提交答案」按钮，disabled 当输入为空
    - `ViewAnswerButton.tsx`: 「查看答案」按钮，需二次确认对话框（避免误点）取消连胜
    - `NextPuzzleButton.tsx`: 「换一题」/「新题目」按钮，跳过当前题不算失败；下次重置单题计时器
    - `StreakLostToast.tsx`: 极简浮动文字提示「连胜中断！」自动消失（无需 toast 库，CSS opacity transition）
  - 主视图职责：
    - 读取 useSettings()
    - 调用 generatePuzzle(settings) 得到题目（在 useEffect 中触发）
    - 维护 GameStats state: { streak, perPuzzleMs, cumulativeMs, currentRound }
    - 维护当前题开始时间 startMs；每秒 setInterval 更新计时显示（不必精确到毫秒）
    - 用户提交后调用 solve() 验证：如果用户表达式的求值 = 24 → streak + 1，停止计时，弹 NextPuzzleButton，下次按「换一题」继续
    - 用户提交一个错误表达式 → streak = 0，显示 StreakLostToast，「查看答案」按钮可主动触发
    - 用户点击「查看答案」核对（二次确认后）→ streak = 0，调用 useSolver().solveAsync 显示解 + 暴露 NextPuzzleButton
    - 累计时间 perPuzzleMs 在停止前累加到 cumulativeMs
  - 单测 `src/__tests__/ui/GameView.test.tsx`：
    - mock generatePuzzle 返回 [3,3,8,8]
    - mock useSolver 返回固定解
    - mock 用户表达式求值
    - 提交正确表达式：streak 1，perPuzzleMs 停止增长
    - 提交错误表达式：streak 0，显示 Toast
    - 点击「查看答案」（二次确认）：streak 0，SolutionsPanel 出现
    - 「换一题」按钮按下后：单题计时归零，重复 generatePuzzle

  **Must NOT do**:
  - 不要写大规模 CSS animation（只在 StreakLostToast 用简单的 opacity transition）
  - 不要求秒级精度的计时（误差 ±1 秒可接受）
  - 不要持久化连胜和计时（仅在内存中）
  - 不要让 ViewAnswerButton 单击成功 — 必须二次确认

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
  - **Skills**: `react-patterns`, `tailwind-patterns`

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Task 6, 7, 8, 9, 11)
  - **Blocks**: Task 11, Task 12, Task 13
  - **Blocked By**: Task 2, 5, 6

  **References**:

  **API/Type References**:
  - `src/game/generator.ts` generatePuzzle
  - `src/hooks/useSolver.ts` solveAsync
  - `src/store/settings.ts` useSettings
  - `src/shared/types.ts` GameRound / GameStats
  - `src/shared/constants.ts` OPERATOR_LABEL / OPERATOR_SYMBOL

  **Test References**:
  - `src/__tests__/ui/SolverView.test.tsx` — 测试风格
  - `src/__tests__/generator.test.ts` — mocking generator 风格

  **External References**:
  - 24 点游戏规则：用户表达式对 4 个数字用算子括号组合；顺序可与原 numbers 不同

  **WHY Each Reference Matters**:
  - 用户体验核心是快速反馈：连胜 / 计时 / 查看答案 / 换题

  **Acceptance Criteria**:

  - [ ] `src/__tests__/ui/GameView.test.tsx` 创建并通过

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: 提交正确表达式连胜 +1
    Tool: Playwright
    Preconditions: Task 6, 5 完成
    Steps:
      1. 渲染 GameView，mock 让 generatePuzzle 固定返回 [3,3,8,8]
      2. 等计时显示 > 00:00
      3. 输入框键入 '8/(3-8/3)'
      4. 点击「提交答案」
      5. StreakCounter 应显示「连胜 1」
      6. 计时器应停止增长
    Expected Result: streak + 1
    Failure Indicators: streak 未增 / Toast 出现
    Evidence: .omo/evidence/task-10-correct-streak.png

  Scenario: 提交错误表达式连胜清零
    Tool: Playwright
    Preconditions: 同上，序贯开始
    Steps:
      1. 上一场景 streak=1
      2. 按「换一题」生成新题
      3. 输入 '1+1' 错的表达式（得 2≠24）
      4. 提交后 StreakCounter 应回到 0
      5. StreakLostToast 应出现含「连胜中断」
    Expected Result: streak 清零 + Toast
    Failure Indicators: Toast 未现 / streak 仍为 1
    Evidence: .omo/evidence/task-10-wrong-streak.png

  Scenario: 查看答案需二次确认且清零连胜
    Tool: Playwright
    Preconditions: 同上，streak=2（mock 设之）
    Steps:
      1. 点击「查看答案」
      2. 出现确认对话框「会清零连胜，确定吗？」
      3. 点击「确定」
      4. StreakCounter 显示 0
      5. SolutionsPanel 出现并显示至少一个解
      6. 按下「换一题」可启动新题
    Expected Result: 二次确认 + streak 清零 + 解展示 + 换题可继续
    Evidence: .omo/evidence/task-10-view-answer.png

  Scenario: 计时器每隔约 1 秒递增
    Tool: Playwright
    Preconditions: 同上
    Steps:
      1. 启动新题，记录本题时间 T0（如显示 00:00）
      2. 等待 3 秒，截图
      3. 计时显示应在「00:02 ~ 00:04」区间
      4. 累计时间 field 同步递增
    Expected Result: 计时按秒推进
    Failure Indicators: 计时器冻结 / 偏差 > 2 秒
    Evidence: .omo/evidence/task-10-timer.png

  Scenario: 换一题立即生成新题且不增加连胜失败
    Tool: Playwright
    Preconditions: 同上
    Steps:
      1. 在题目中点击「换一题」
      2. GameCards 应显示 4 个新数字（mock 控制随机数验证）
      3. StreakCounter 保持不变
      4. 计时器本项目归零重置
    Expected Result: 换题不影响连胜
    Failure Indicators: streak 清零 / 计时未重置
    Evidence: .omo/evidence/task-10-next-puzzle.png

  Scenario: 生成题退化无解时提示取消生成（边界用例）
    Tool: Playwright
    Preconditions: 同上
    Steps:
      1. mock generatePuzzle 返回 null
      2. GameView 应显示「未能生成有解题目，请放宽设置」
      3. 不崩不卡死
    Expected Result: 友好的回退 UI
    Evidence: .omo/evidence/task-10-no-puzzle.png
  ```

  **Evidence to Capture**:
  - [ ] task-10-correct-streak.png
  - [ ] task-10-wrong-streak.png
  - [ ] task-10-view-answer.png
  - [ ] task-10-timer.png
  - [ ] task-10-next-puzzle.png
  - [ ] task-10-no-puzzle.png

  **Commit**: YES
  - Message: `feat(ui): 实现游戏视图（计时 + 连胜 + 提交 + 查看答案）`
  - Files: `src/ui/game/GameView.tsx`, `src/ui/game/{GameTimer,StreakCounter,GameCards,GameExpressionInput,SubmitAnswerButton,ViewAnswerButton,NextPuzzleButton,StreakLostToast}.tsx`, `src/__tests__/ui/GameView.test.tsx`
  - Pre-commit: `pnpm test src/__tests__/ui/GameView.test.tsx --run`

- [ ] 11. 模式切换 Tab 容器布局

  **What to do**:
  - 在 `src/ui/App.tsx` 替换 Task 5 的占位内容
  - 在 `src/ui/ModeTabs.tsx` 实现 Tab 切换：「求解器」与「挑战」两个标签
  - 改造 `Layout` 让 SettingsBar 显示在主体上方一行（共享给两种模式）
  - 默认显示「求解器」Tab
  - Tab 切换时仅切换显示内容，不卸载另一 Tab 的 state（用 CSS hidden 或条件渲染）
    简化选择：条件渲染（unmount）；GameView 状态不保留（切回游戏从新题开始计时）
  - Tabs 使用纯按钮实现，避免引入额外 UI 库
  - 简测 `src/__tests__/ui/ModeTabs.test.tsx`：
    - 点击「挑战」按钮，渲染 GameView 区域；点击「求解器」回到 SolverView
    - 「求解器」/「挑战」/「设置」各 label 包含中文

  **Must NOT do**:
  - 不引入 react-router（无路由必要）
  - 不做 URL hash 切换（除非实现极其简短）

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 简单 Tab 容器逻辑
  - **Skills**: `react-patterns`

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Task 6, 7, 8, 9, 10)
  - **Blocks**: Task 12
  - **Blocked By**: Task 5, 8, 9, 10

  **References**:

  **API/Type References**:
  - `src/ui/solver/SolverView.tsx`
  - `src/ui/game/GameView.tsx`
  - `src/ui/settings/SettingsBar.tsx`
  - `src/ui/Layout.tsx`

  **Test References**:
  - `src/__tests__/ui/Layout.test.tsx`

  **Acceptance Criteria**:

  - [ ] `src/__tests__/ui/ModeTabs.test.tsx` 通过

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: 在两个模式间切换正确显示对应视图
    Tool: Playwright
    Preconditions: Task 8, 9, 10 完成
    Steps:
      1. 启动 dev server
      2. 默认渲染「求解器」面板
      3. 断言求解 SolveButton 文字存在
      4. 点击顶部「挑战」
      5. 断言渲染 StreakCounter 文字存在
      6. 切回「求解器」
      7. 断言 SolveButton 重新出现
      8. 截图
    Expected Result: Tab 切换正常
    Evidence: .omo/evidence/task-11-tab-switch.png

  Scenario: SettingsBar 始终可见且在两个模式下都能修改设置
    Tool: Playwright
    Preconditions: 同上
    Steps:
      1. 在「求解器」下取消勾选「幂」
      2. 切到「挑战」
      3. SettingsBar 仍应在顶部，「幂」依然不勾选
      4. 重新勾选「幂」，切回「求解器」
      5. 在 SolverView 中看到当前运算符徽标 含「幂」
    Expected Result: 设置共享一致
    Failure Indicators: 切换 Tab 设置丢失 / 错位
    Evidence: .omo/evidence/task-11-shared-settings.png
  ```

  **Evidence to Capture**:
  - [ ] task-11-tab-switch.png
  - [ ] task-11-shared-settings.png

  **Commit**: YES
  - Message: `feat(ui): 实现模式切换 Tab 容器布局`
  - Files: `src/ui/App.tsx`, `src/ui/ModeTabs.tsx`, `src/__tests__/ui/ModeTabs.test.tsx`
  - Pre-commit: `pnpm test src/__tests__/ui/ --run`

- [ ] 12. 全局状态钩子 + 端到端数据流

  **What to do**:
  - 在 `src/hooks/useGame.ts` 抽取游戏视图的状态机逻辑（如 Task 10 直接混入也可，这里抽出供 Task 14 E2E 复用）：
    - API: `useGame()` → `{ stats, currentNumbers, currentExpression, startNewPuzzle(), submitAnswer(), viewAnswer(), setExpression(), nextPuzzle() }`
    - 内部使用 useSettings/useSolver/generatePuzzle 组合
    - 表达式求值复用 engine 的「eval 求值」helper（可从 engine 抽 `evaluateExpression(ast)` 单独导出供非 solve 场景用 — 注意此改动需追加 engine TDD 测试）
  - 在 `src/hooks/useSolver.ts` 修复任何 Task 7 未完成的清理逻辑（终止行为、错误传出）
  - 在 `src/hooks/useGame.ts` 单测新一轮：mock 所有依赖，断言端到端：startNewPuzzle 后 currentNumbers 有 4 个；submitAnswer('8/(3-8/3)') 对 [3,3,8,8] 应得 streak + 1
  - 串联 SolverView / GameView 实际读 useSolver/useGame，移除 mock
  - 让 dev server 同时支持纯 Vite 端口 1420（已有）+ Tauri WebView 加载
  - 整合 Vite proxy / Tauri dev 流程验证：`pnpm tauri dev` 能拉起 Tauri 窗口，窗口内显示相同 UI

  **Must NOT do**:
  - 不要把业务逻辑泄露进组件 props
  - 不要把 useSettings/useGame/useSolver 做成全局 singleton 不便测试

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 状态机抽取 + 集成，需要谨慎推理时序
  - **Skills**: `react-patterns`, `test-driven-development`

  **Parallelization**:
  - **Can Run In Parallel**: NO（是集成节点；当前 Wave 仅此任务依赖所有前置）
  - **Parallel Group**: Wave 4 (sequential blocker of Task 14)
  - **Blocks**: Task 14
  - **Blocked By**: Task 6, 7, 8, 9, 10, 11

  **References**: 全部前置任务的输出

  **Acceptance Criteria**:
  - [ ] `src/__tests__/hooks/useGame.test.ts` 通过
  - [ ] `pnpm tauri dev` 启动后 WebView 显示中文界面、SettingsBar 与两 Tab 可用

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: Tauri WebView 启动且包含全部功能
    Tool: Playwright（连接到 Tauri WebView dev 端口）
    Preconditions: 全部前置 Task 完成
    Steps:
      1. 启动 `pnpm tauri dev`（后台进程）
      2. 等待 15 秒让 Tauri 窗口启动并加载 http://localhost:1420
      3. Playwright 连接 http://localhost:1420
      4. 断言标题「24点」、SettingsBar、「求解器」/「挑战」Tab 可见
      5. 切到「挑战」执行一次答题
    Expected Result: Tauri 内 UI 与纯 Vite 一致
    Failure Indicators: Tauri 窗口崩溃 / WebView 黑屏 / 中文乱码
    Evidence: .omo/evidence/task-12-tauri-integration.png

  Scenario: 端到端求解流程串通
    Tool: Playwright
    Steps:
      1. 进入「求解器」
      2. 输入 3,3,8,8 + 求解
      3. 解出现 + 展开 + 切到「挑战」答一题回切「求解器」新题
    Expected Result: 全流程通过
    Evidence: .omo/evidence/task-12-e2e-flow.png

  Scenario: engine 拓展 evaluateExpression 单测通过（如需移动 helper）
    Tool: Bash
    Steps:
      1. pnpm test src/__tests__/solver.test.ts --run 全过
    Expected Result: 0 失败
    Evidence: .omo/evidence/task-12-solver-regression.txt
  ```

  **Evidence to Capture**:
  - [ ] task-12-tauri-integration.png
  - [ ] task-12-e2e-flow.png
  - [ ] task-12-solver-regression.txt

  **Commit**: YES
  - Message: `feat(app): 串联全局状态钩子与端到端数据流`
  - Files: `src/hooks/useGame.ts`, `src/hooks/useSolver.ts`, `src/hooks/__tests__/useGame.test.ts`, `src/solver/engine.ts`（如需）, 视图组件可能小幅修改
  - Pre-commit: `pnpm test --run`

- [ ] 13. 边界健壮性与输入校验加固

  **What to do**:
  - 在所有用户输入入口添加严格校验与友好中文错误提示：
    - SolverView NumberInputBar：拒绝 0、14+、非整数；状态变化显示红色 1px 边框 + 文字「请输入 1-13 之间的数字」
    - GameView GameExpressionInput：拒绝未关闭括号、不在启用集中的运算符；用正则 + AST parser 校验；状态侧动态显示「括号不匹配」「该运算符未启用」等提示
    - SettingsBar 在「全部数字都禁用」时给提示「请至少启用一个数字」并阻止使用
    - SettingsBar 在「全部运算符都禁用」时同样提示
  - 在 `src/solver/engine.ts` 添加：除零分支显式跳过（不输出 NaN）；指数剪枝：若底数为 0 且指数 = 0 视为 1（一致于 Math.pow），但仍受 MAX_INTERMEDIATE 约束
  - 在 useSolver/useGame 监听 window 'beforeunload' 防止用户在求解中直接关闭，但只显示 confirm 不阻塞长任务流程（可考虑不加，简单优先）
  - 在 Settings store 的错误恢复路径加 console.warn（dev only）说明回退原因

  **Must NOT do**:
  - 不引入额外的错误监控库（无 Sentry 等）
  - 不允许 alert() 在主 UI，使用 toast / inline 错误

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: `react-patterns`, `testing-patterns`

  **Parallelization**:
  - **Can Run In Parallel**: YES（与 Task 12 部分并行可：二者前置不同）
  - **Parallel Group**: Wave 4 (alongside Task 12; Task 14 必须等本任务完成)
  - **Blocks**: Task 14
  - **Blocked By**: Task 3, Task 8, Task 10

  **References**:
  - `src/solver/engine.ts`
  - `src/ui/solver/SolverView.tsx`
  - `src/ui/game/GameView.tsx`
  - `src/ui/settings/SettingsBar.tsx`

  **Acceptance Criteria**:
  - [ ] 边界 UI 测试通过

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: 全部数字禁用时给出友好提示
    Tool: Playwright
    Steps:
      1. 取消勾选所有 13 个数字
      2. SettingsBar 中部应显示「请至少启用一个数字」
      3. 切到「求解器」点击选牌，无数字被渲染
      4. 切到「挑战」，GameView 提示「未能生成有解题目，请放宽设置」
    Expected Result: 友好提示生效
    Evidence: .omo/evidence/task-13-no-numbers.png

  Scenario: 用户表达式未闭合括号被拒
    Tool: Playwright
    Steps:
      1. 挑战模式输入 '8/(3-8/3'
      2. 提交时应弹出 inline 错误「括号不匹配」
    Expected Result: 拒绝错误表达式
    Evidence: .omo/evidence/task-13-unbalanced-paren.png

  Scenario: 使用未启用运算符提交被拒
    Tool: Playwright
    Steps:
      1. 在 SettingsBar 中取消勾选「幂」
      2. 切到「挑战」输入 '2^3+4*4'
      3. 提交时应提示「该运算符未启用」或自动视为错答（连胜清零）
    Expected Result: 友好校验 或 视为错误算式清零连胜（二选一致实现）
    Evidence: .omo/evidence/task-13-disabled-op.png

  Scenario: Solver 不输出 NaN 除零分支（回归）
    Tool: Bash
    Steps:
      1. 输入含除 0 可能的牌面，多次跑 solve
      2. 不应出现含 'NaN' 的解
    Expected Result: 0 个 NaN 解
    Evidence: .omo/evidence/task-13-no-nan.txt
  ```

  **Evidence to Capture**:
  - [ ] task-13-no-numbers.png
  - [ ] task-13-unbalanced-paren.png
  - [ ] task-13-disabled-op.png
  - [ ] task-13-no-nan.txt

  **Commit**: YES
  - Message: `feat(robustness): 边界健壮性与输入校验加固`
  - Pre-commit: `pnpm test --run`

- [ ] 14. Playwright E2E 冒烟测试

  **What to do**:
  - 在 `tests/e2e/spec.ts` 实现以下核心旅程的 E2E 测试（用 @playwright/test）：
    - 各 Task 中已出现的 QA Scenario 选择最关键的 6 个端到端串联：
      1. 求解：输入 → 求解 → 展开看全部
      2. 求解：无解提示
      3. 游戏：连胜 → 错答清零
      4. 游戏：查看答案清零、二次确认
      5. 设置：勾选切换持久化跨刷新
      6. 切换 Tab：两个模式互相切换且设置共享
  - 在 `package.json` 的 `test:e2e` 脚本里加上 `playwright test`
  - 配置 `playwright.config.ts` 指向 dev server localhost:1420，auto-restart 选项
  - 这些 E2E 不要求覆盖所有边界，仅作为冒烟测试

  **Must NOT do**:
  - 不要让 E2E 依赖真实网络 IPC 或 Tauri Rust 后端（纯 Vite dev server 即可）
  - 不要做长时截图对比

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: `test-driven-development`, `testing-patterns`

  **Parallelization**:
  - **Can Run In Parallel**: NO（依赖 13 完成）
  - **Parallel Group**: Wave 4 (last, blocks Final Wave)
  - **Blocks**: F1-F4
  - **Blocked By**: Task 12, Task 13

  **References**:
  - 各 Task 的 QA Scenario 规范
  - `https://playwright.dev/docs/writing-tests`

  **Acceptance Criteria**:
  - [ ] `tests/e2e/spec.ts` 已创建
  - [ ] `pnpm test:e2e` 通过全部 6 个场景

  **QA Scenarios (MANDATORY)**:

  ```
  Scenario: E2E 套件整体跑通
    Tool: Bash
    Preconditions: dev server 已起 或 playwright.config 配置 webServer 字段自动启动
    Steps:
      1. 运行 `pnpm test:e2e`
      2. 全部 6 个测试通过
      3. 输出报告 traced.zip 可点击
    Expected Result: 6 pass / 0 fail
    Failure Indicators: 任何失败
    Evidence: .omo/evidence/task-14-e2e-results.txt + html report path
  ```

  **Evidence to Capture**:
  - [ ] task-14-e2e-results.txt

  **Commit**: YES
  - Message: `test(e2e): 添加 Playwright E2E 冒烟测试`
  - Files: `tests/e2e/spec.ts`, `playwright.config.ts`, `package.json`
  - Pre-commit: `pnpm test:e2e`

---

## Final Verification Wave (MANDATORY — 在所有实现任务完成后)

> 4 个评审任务并行运行。全部通过后才呈现给用户并等待明确「okay」。
> **不要在收到 user okay 前自动标记 F1-F4 完成**。被拒或用户反馈 → 修复 → 重跑 → 再次呈现 → 等待 okay。

- [ ] F1. **计划合规审计** — `oracle` + `code-review-checklist`
  逐条核对计划中的「Must Have」每一项是否都有实现（读文件、curl 端点、跑命令）。逐条核对「Must NOT Have」是否搜索代码库未发现禁用模式 — 命中即拒（附 file:line）。检查 `.omo/evidence/` 证据文件存在。比对交付物与计划的吻合度。
  Output: `Must Have [N/N] | Must NOT Have [N/N] | Tasks [N/N] | VERDICT: APPROVE/REJECT`

- [ ] F2. **代码质量评审** — `unspecified-high` + `code-reviewer`
  在 `K:\xxq\twentyfour-game` 跑 `pnpm test`、`pnpm lint`、`pnpm build`。检查所有变更文件中的 AI slop：`any` 滥用、空 catch、debug 日志、注释掉的代码、未使用导入、过度抽象、冗余注释。命名检查（避免 `data/result/item/temp` 等通用名）。
  Output: `Build [PASS/FAIL] | Lint [PASS/FAIL] | Tests [N pass/N fail] | Files [N clean/N issues] | VERDICT`

- [ ] F3. **真实手动 QA** — `unspecified-high` + `playwright` skill
  从干净状态启动 `pnpm tauri dev`。执行**每个任务**的 QA 场景，按原文步骤跑、留证据。包括跨任务集成（求解风格 + 游戏连胜共享设置），以及边缘用例（清空所有运算符、禁用所有数字、关闭窗口再打开、设置损坏）。
  证据存到 `.omo/evidence/final-qa/`。
  Output: `Scenarios [N/N pass] | Integration [N/N] | Edge Cases [N tested] | VERDICT`

- [ ] F4. **范围合规核对** — `deep`
  对每个 Task：核对「What to do」与实际 diff（`git -C K:\xxq\twentyfour-game log/diff`）；1:1 比对 — 计划要做的都做了（无漏）、计划外的不做（无扩张）。检查「Must NOT do」合规性。检查是否有跨任务污染（Task N 改了 Task M 的文件）。标记任何未声明的变更。
  Output: `Tasks [N/N compliant] | Contamination [CLEAN/N issues] | Unaccounted [CLEAN/N files] | VERDICT`

---

## Commit Strategy

- **Task 1**: `chore: 初始化 Tauri+React+TS 项目脚手架与测试基础设施`
- **Task 2**: `feat(types): 添加领域类型与运算符/牌面常量`
- **Task 3**: `feat(solver): 实现 24 点求解器核心算法（含 TDD 测试）`
- **Task 4**: `feat(store): 实现设置持久化 store（含 TDD 测试）`
- **Task 5**: `feat(ui): 搭建应用外壳与设计令牌`
- **Task 6**: `feat(game): 实现可解性保证的题目生成器（含 TDD 测试）`
- **Task 7**: `feat(solver): 添加 Web Worker 桥避免阻塞 UI`
- **Task 8**: `feat(ui): 实现求解视图（数字输入 + 选牌 + 解展示）`
- **Task 9**: `feat(ui): 实现 SettingsBar 运算符/数字可勾选面板`
- **Task 10**: `feat(ui): 实现游戏视图（计时 + 连胜 + 提交 + 查看答案）`
- **Task 11**: `feat(ui): 实现模式切换 Tab 容器布局`
- **Task 12**: `feat(app): 串联全局状态钩子与端到端数据流`
- **Task 13**: `feat(robustness): 边界健壮性与输入校验加固`
- **Task 14**: `test(e2e): 添加 Playwright E2E 冒烟测试`
- **Final Wave F1-F4**: 不单独 commit；修复内容并入对应 Task 的修正 commit
- **Pre-commit 钩子**: `pnpm test --run` 必须全过

---

## Success Criteria

### Verification Commands
```bash
# 启动开发模式（应成功启动 Tauri 窗口并显示中文界面）
cd K:\xxq\twentyfour-game && pnpm tauri dev

# 单元测试全过
cd K:\xxq\twentyfour-game && pnpm test           # Expected: all pass, coverage >= 90% on key modules
cd K:\xxq\twentyfour-game && pnpm test --run     # Expected: 0 failures

# Lint 与类型检查
cd K:\xxq\twentyfour-game && pnpm lint           # Expected: 0 errors
cd K:\xxq\twentyfour-game && pnpm typecheck      # Expected: 0 errors

# E2E
cd K:\xxq\twentyfour-game && pnpm test:e2e       # Expected: all critical journeys pass

# 构建产物
cd K:\xxq\twentyfour-game && pnpm tauri build    # Expected: produces dist/{*.exe,*.msi}
```

### Final Checklist
- [ ] 所有「Must Have」均存在并可用
- [ ] 所有「Must NOT Have」均未在代码中出现
- [ ] 所有单元测试通过、覆盖率达标
- [ ] 所有 E2E 冒烟场景通过
- [ ] 应用可在断网下完整运行
- [ ] 设置关闭重启后保留
- [ ] 全部 UI 文字为简体中文
- [ ] Final Wave 4 评审通过并获得用户明确 okay