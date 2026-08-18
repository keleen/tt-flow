# TT Flow v3 Skill-first 插件设计规格

## 1. 背景与目标

TT Flow v3 是面向已有前端 Git 仓库的 Codex 插件，用于把需求澄清、设计审批、实施计划、TDD 编码、独立验收、代码审查、分支评估和交付证据组织成一个可审查、可复核的交付流程。

v3 替代 TT Flow v2 的脚本控制平面方案。v2 中已经确认的双审批、严格 TDD、多智能体隔离、独立验收、独立代码审查、整分支评估和证据交付继续保留；复杂状态机、WAL、封印系统、插件安装事务和常驻控制面不进入 v3 运行时架构。

目标版本为 `3.0.0`，插件名称为 `tt-flow`，主入口限定名为 `$tt-flow:tt-flow`。

一次完整交付必须满足：

1. 需求、资料和范围经过澄清。
2. `design.md` 设计取得用户明确批准。
3. `implementation-plan.md` 与 `test-case.md` 组成的计划包取得用户明确批准。
4. 可执行代码按 RED-GREEN-REFACTOR 实现。
5. 所有适用质量门通过，且没有新增失败。
6. 独立代码审查和整分支评估中的 P0、P1、P2 清零；或者用户明确接受 `PARTIAL`。
7. 生成已脱敏、可复核的 `delivery-report.md` 和证据索引。

## 2. 范围与非目标

### 2.1 支持范围

首版支持已有 Vue、Nuxt、React 和 Next.js Git 仓库中的前端开发交付，任务类型包括：

- 新功能。
- 缺陷修复。
- 重构。
- 性能优化。
- 测试补充。
- 文档和配置修改。

输入资料可以包含自然语言、PRD、Figma 链接、UI 截图、埋点文档、技术方案、接口文档、线上页面和测试账号。资料按任务选用，不作为统一必填项。

monorepo 中只允许修改目标前端应用及其直接依赖、确实被使用的前端共享包。

### 2.2 非目标

TT Flow v3 不负责：

- 创建新项目。
- 修改独立 Java、Go、Python 或 Node.js 后端服务。
- 自动 Git commit、push、merge、rebase、部署或发布。
- 自动创建、切换或删除分支和 worktree。
- 提供本机 Web UI、HTTP API、SSE 服务或后台控制台。
- 维护 SQLite、事件投影、WAL、长期状态服务或任务队列。
- 提供操作系统级文件、Shell、浏览器或 MCP 代理。
- 运行时联网更新内置 Skill。
- 自我修改或自动发布插件新版本。
- 自定义 Marketplace 安装事务和崩溃恢复控制平面。

插件安装、更新和发布使用 Codex 官方插件工具完成，不属于前端需求交付工作流。

## 3. 核心设计决策

### 3.1 Skill-first

流程判断、需求分析、设计、计划、实现方法、调试、验收和审查由 Skill 定义。`tt-flow` 主 Skill 只负责编排、审批、角色隔离、结果聚合和终态判断；专项 Skill 负责各自领域，不得冒充完整交付已经完成。

每个 Skill 聚焦一个可识别的用户目标或验收目标。`SKILL.md` 保持精简，详细标准放入该 Skill 的 `references/`。只有机械、重复且必须确定执行的工作才使用 `scripts/`。脚本不得模拟智能体判断，也不得形成后台服务或任务控制台。

### 3.2 开源优先

Skill 来源优先级固定为：

1. 官方维护且具有明确开源许可证的 Skill。
2. 成熟社区维护、许可证兼容且能够独立使用的 Skill。
3. 没有合适开源实现时，使用 `$skill-creator` 自行生成。

不得复制许可证不明确、禁止再分发或仅受产品使用条款约束的 Skill。连接器或 MCP 可以作为工具依赖使用，但不因此复制其非开源 Skill 内容。

根目录 `UPSTREAM.json` 必须记录每个引入 Skill 的来源仓库、相对路径、tag、版本、固定 commit、许可证、引入文件 SHA-256、TT Flow 修改项和修改原因。禁止从浮动的 `main`、`master` 或 `next` 自动更新。上游升级必须作为 TT Flow 新版本开发，重新执行 Skill 测试和插件验收。

### 3.3 双审批

编码前必须经过两个审批点：

1. `design.md` 设计批准。
2. `implementation-plan.md` 与 `test-case.md` 组成的计划包批准。

批准后的正文发生实质变化时，对应批准立即失效。任务重新进入 `WAITING_USER`，不得沿用旧批准继续编码。无法验证批准时必须重新询问用户。

### 3.4 严格 TDD

所有业务代码、测试工具和辅助脚本遵循：

1. RED：先写失败测试。
2. Verify RED：确认失败来自目标行为缺失。
3. GREEN：编写最小实现。
4. Verify GREEN：确认同一测试通过。
5. REFACTOR：在测试保持通过时整理实现。

纯文档任务可以用结构检查代替可执行 RED，但必须在获批计划中说明。

### 3.5 仓库优先与最小改动

TT Flow 必须首先读取 `AGENTS.md`、仓库规范、依赖、配置和现有测试。实现时优先复用现有组件、设计令牌、composable/hook、工具函数、状态管理和请求层。

插件不得主动升级框架、包管理器或无关依赖，不得进行与需求无关的重构和清理。用户已有改动必须被保护；发生范围重叠时先询问用户。

## 4. 插件架构与目录

### 4.1 架构

```mermaid
flowchart TD
    U["用户需求与资料"] --> O["tt-flow 主编排 Skill"]
    O --> R["需求分析与设计审批"]
    R --> P["计划与测试审批"]
    P --> I["TDD 实施 Skills"]
    I --> V["独立验收 Skills"]
    V --> C["代码审查与分支评估"]
    C --> D["验证与交付报告"]
```

插件 manifest 的最小规划为：

| 字段 | 值 |
|---|---|
| `name` | `tt-flow` |
| `version` | `3.0.0` |
| `description` | 面向 Vue/Nuxt 与 React/Next.js 的 Skill-first 前端开发交付流程 |
| `skills` | `./skills/` |

v3 不提供自有 MCP 服务，因此默认不声明 `.mcp.json` 或 `.app.json`。只有某个 Skill 确实依赖外部工具时，才在该 Skill 的 `agents/openai.yaml` 中声明依赖。

### 4.2 Skill 清单

| Skill | 触发场景 | 核心职责 | 来源 |
|---|---|---|---|
| `tt-flow` | 用户要求完整完成前端开发需求 | 编排全流程、审批、派发、门禁和报告 | 自研 |
| `requirement-analysis` | 输入包含 PRD、埋点文档、UI、截图、Figma 或自然语言需求 | 识别资料类型、信息充分性、范围和验收目标 | 自研 |
| `frontend-component-delivery` | 新增或修改页面、组件、样式、交互或前端业务代码 | 复用审计、实现边界、框架规范和组件交付 | 自研 |
| `figma-implement-design` | 存在 Figma 链接或 Figma 节点 | 获取设计上下文、截图和素材并指导实现 | 基于 Open Design，Apache-2.0 |
| `playwright-e2e-validation` | 改动影响运行时行为、路由、请求或用户流程 | 编写和执行独立 E2E 验收 | 基于 Microsoft Playwright CLI Skill，Apache-2.0 |
| `storybook-visual-validation` | Figma/UI 任务修改可复用组件或 Story | Story 状态、computed style 和截图差异验收 | 自研 |
| `frontend-quality-validation` | UI、SSR、SEO、埋点、可访问性或性能受到影响 | 选择并执行适用专项质量门 | 自研 |
| `branch-change-test-assessment` | 功能完成、修复完成或准备交付 | 评估整分支改动、测试覆盖和剩余风险 | 自研 |

以下九个方法论 Skill 基于 `obra/superpowers` `v6.3.0`，许可证为 MIT：

1. `brainstorming`
2. `writing-plans`
3. `test-driven-development`
4. `systematic-debugging`
5. `dispatching-parallel-agents`
6. `subagent-driven-development`
7. `requesting-code-review`
8. `receiving-code-review`
9. `verification-before-completion`

适配只允许：

- 将流程交流和交付文档改为中文。
- 移除自动 Git commit、worktree 和分支收尾行为。
- 对齐 TT Flow 的双审批、Git 只读、角色隔离和证据要求。
- 保留原许可证、版本、来源和修改说明。

开源来源基线为：

| 能力 | 固定基线 | 许可证 |
|---|---|---|
| Superpowers 方法论 Skills | `v6.3.0`；实施时同时锁定 tag 对应 commit | MIT |
| Open Design `figma-implement-design` | commit `e11616da3dddc89e7181153a7cbe07d1a938e6c2` | Apache-2.0 |
| Microsoft Playwright CLI Skill | `v0.1.18`，commit `ca196c297169a494ee5517584883eada60dc8d0e` | Apache-2.0 |
| `pixelmatch` | `v7.2.0` | ISC |

不复制 Figma 官方非开源 Skill。Figma 官方连接器只作为用户已授权的工具候选使用。

### 4.3 自研 Skill 生成规则

没有合适开源实现时，必须使用 `$skill-creator` 和 `writing-skills` 逐个创建：

1. 准备应触发、不应触发、输入不完整和边界场景。
2. 在没有该 Skill 时运行基线场景并记录失败。
3. 编写最小 `SKILL.md`。
4. 用相同场景验证行为改善。
5. 修复触发范围、遗漏步骤和错误输出。
6. 当前 Skill 验证通过后，才能创建下一个 Skill。

每个 `SKILL.md` 必须包含清晰的 `name` 和触发型 `description`，正文优先控制在 500 行以内。

### 4.4 脚本边界

允许的脚本仅承担机械职责：

| 脚本 | 所属 Skill | 机械职责 |
|---|---|---|
| `repo-preflight.mjs` | `tt-flow` | 检测 Git、分支、框架、workspace、包管理器和基础命令 |
| `validate-task-artifacts.mjs` | `tt-flow` | 检查必需文档、审批记录、任务状态和证据索引 |
| `scan-evidence.mjs` | `tt-flow` | 检查敏感模式、空文件、缺失证据和文件哈希 |
| `collect-branch-context.mjs` | `branch-change-test-assessment` | 收集 merge-base、提交、暂存、未暂存和未跟踪改动 |
| `visual-diff.mjs` | `storybook-visual-validation` | 归一化截图并计算像素差异 |

脚本应放在所属 Skill 的 `scripts/` 中。除视觉比较器确需打包依赖外，不建设共享 `dist/tt-flow-core`。

脚本不得判断用户真正需求、自动批准设计或计划、决定任务是否可以扩大范围、代替头脑风暴/根因分析/代码审查、自动修改业务代码或测试断言、在运行时改变视觉阈值和质量门、维护常驻进程/数据库/队列/控制平面。

### 4.5 推荐目录结构

```text
tt-flow/
├── .codex-plugin/
│   └── plugin.json
├── skills/
│   ├── tt-flow/
│   │   ├── SKILL.md
│   │   ├── references/
│   │   │   ├── workflow.md
│   │   │   ├── approvals.md
│   │   │   └── evidence.md
│   │   └── scripts/
│   │       ├── repo-preflight.mjs
│   │       ├── validate-task-artifacts.mjs
│   │       └── scan-evidence.mjs
│   ├── requirement-analysis/
│   ├── frontend-component-delivery/
│   ├── figma-implement-design/
│   ├── playwright-e2e-validation/
│   ├── storybook-visual-validation/
│   │   └── scripts/visual-diff.mjs
│   ├── frontend-quality-validation/
│   ├── branch-change-test-assessment/
│   │   └── scripts/collect-branch-context.mjs
│   └── <9 个方法论 Skills>/
├── tests/
│   ├── skills/
│   ├── scripts/
│   └── fixtures/
├── LICENSES/
├── UPSTREAM.json
├── THIRD_PARTY_NOTICES.md
└── package.json
```

插件根目录不包含运行时数据库、任务守护进程、安装事务实现或大量状态 schema。

## 5. 端到端工作流

### 5.1 阶段 0：预检

`tt-flow` 必须：

1. 确认当前目录属于已有 Git 仓库且处于具名分支。
2. 读取适用的 `AGENTS.md`、仓库规范和测试说明。
3. 记录 `HEAD`、默认分支、工作区状态和用户已有改动。
4. 识别 Vue、Nuxt、React 或 Next.js 目标应用。
5. 识别目标 workspace、包管理器、锁文件和已有质量命令。
6. 检查文档、Figma、浏览器、Storybook、Playwright 和多智能体能力。

非 Git 仓库、detached HEAD、应用识别冲突或用户改动与候选范围重叠时进入 `WAITING_USER`。插件不得自行创建或切换分支。

完整交付依赖多智能体能力。能力不可用时进入 `WAITING_USER`，不能降级为同一个智能体同时实施、验收和审查；用户确认无法恢复并选择结束时，终态为 `BLOCKED`。

### 5.2 阶段 1：资料识别与设计

依次使用：

1. `requirement-analysis`
2. `brainstorming`
3. UI 任务追加 `frontend-component-delivery`
4. Figma 任务追加 `figma-implement-design`

设计必须覆盖目标、范围、非目标、复用方案、行为、UI、数据流、错误处理、风险和验收标准。

生成 `design.md` 后停止，等待用户明确批准。批准前禁止编写实现代码和实现测试。

### 5.3 阶段 2：实施计划与测试用例

使用 `writing-plans` 生成：

- 文件级实施步骤。
- 子任务与依赖关系。
- 每个任务的 RED/GREEN 命令。
- 单元、组件、集成、E2E 和视觉用例。
- 依赖、文件删除/重命名和外部副作用。
- 质量门、证据位置和不适用理由。

`implementation-plan.md` 与 `test-case.md` 作为一个审批包。用户批准前不得编码。

### 5.4 阶段 3：任务拆分与派发

使用 `subagent-driven-development` 执行计划；存在两个以上互不影响的任务时，使用 `dispatching-parallel-agents`。

只有同时满足以下条件才允许并行：

- 可写文件不重叠。
- 不共享锁文件、生成目录、端口、浏览器或证据目录。
- 不存在顺序依赖。

不得为了并行创建 worktree。

### 5.5 阶段 4：TDD 实施

实施子智能体使用：

- `test-driven-development` 完成 RED-GREEN-REFACTOR。
- 遇到失败或异常时使用 `systematic-debugging`。
- UI/组件任务同时遵循 `frontend-component-delivery`。

缺陷修复必须先稳定复现；重构必须先锁定既有行为；性能优化必须先建立可比较基线。

### 5.6 阶段 5：独立验收

根据改动选择专项 Skill：

- 运行时行为：`playwright-e2e-validation`。
- Figma 或 UI 参考：`storybook-visual-validation`。
- 可访问性、SSR、SEO、埋点或性能：`frontend-quality-validation`。

验收角色不得修改业务实现、测试目标或阈值。发现问题必须退回实施角色修复并重新验收。

### 5.7 阶段 6：独立代码审查

使用 `requesting-code-review` 派发未参与实现的审查子智能体。审查覆盖：

- 需求一致性。
- 边界和错误路径。
- 安全与敏感数据。
- 性能和资源清理。
- 框架约束。
- 测试有效性。
- 未授权改动。

使用 `receiving-code-review` 处理反馈。P0、P1、P2 必须修复并重新验证；需要扩大范围时返回相应审批阶段。

### 5.8 阶段 7：整分支评估与交付

使用 `branch-change-test-assessment` 检查：

- merge-base 到当前 `HEAD` 的提交改动。
- 暂存、未暂存和标准未跟踪文件。
- 任务开始前已有改动与本次改动的区别。
- 测试覆盖、遗漏场景和剩余风险。

最后使用 `verification-before-completion` 重跑适用门禁，生成 `delivery-report.md` 和证据索引。

## 6. 任务文档与审批

每个任务使用：

```text
docs/feature/<安全分支名>/
├── design.md
├── implementation-plan.md
├── test-case.md
├── figma-validation.md        # 仅 Figma 任务
├── delivery-report.md
└── evidence/
    ├── task.json
    ├── approvals.json
    ├── baseline/
    ├── tdd/
    ├── validation/
    ├── code-review/
    ├── branch-assessment/
    └── evidence-index.json
```

审批记录至少保存批准时间、批准对象、文件 SHA-256 和用户批准文本或消息引用：

- 设计批准绑定 `design.md`。
- 计划批准绑定 `implementation-plan.md`、`test-case.md` 及其引用的子文件。
- 获批文件内容变化后必须重新批准。

不维护审批哈希链、封印 generation、lease WAL 或复杂恢复事务。无法验证批准时重新询问用户。

## 7. 角色隔离与任务契约

### 7.1 角色隔离

| 角色 | 职责 | 约束 |
|---|---|---|
| 主编排者 | 审批、派发、范围控制、结果核验和报告 | 不代替实施、E2E、视觉验收或审查 |
| 实施者 | TDD、业务代码和目标测试 | 不自行宣布独立验收通过 |
| E2E 验收者 | Playwright 用例与证据 | 不修改业务实现 |
| 视觉验收者 | Storybook、样式与截图比较 | 对业务代码只读 |
| 代码审查者 | 独立审查和 P0-P3 分级 | 不直接扩大范围 |
| 分支评估者 | 整分支测试影响评估 | 不修改业务文件 |

实施者、E2E 验收者、视觉验收者和代码审查者在适用时必须由不同子智能体承担。分支评估可以由代码审查者在审查结束后继续执行，但不能由实施者承担。

### 7.2 最小任务契约

每个子任务只需包含：

- `contractId`、角色和目标。
- 前置任务和依赖。
- 可写、只读和禁止范围。
- 允许删除或重命名的文件。
- 独占资源。
- 执行命令、检查项和预期结果。
- 外部写入或副作用授权。
- 独占证据目录。

契约变化影响目标、文件范围、依赖、测试或副作用时，计划批准失效。

## 8. 质量门与证据

### 8.1 质量门

| 变更类型 | 强制门禁 |
|---|---|
| 所有任务 | 仓库规则、双审批、既有失败基线、适用 lint/type/test/build、独立审查、分支评估 |
| 可执行代码 | RED-GREEN-REFACTOR |
| 运行时行为 | Playwright E2E |
| UI 或交互 | 可访问性、响应式和浏览器验证 |
| Figma/UI 参考 | 结构、computed style、字体、素材和截图比较 |
| Nuxt/Next 服务端 | SSR、hydration、直接访问、错误路径和环境变量隔离 |
| 公开页面 | title、canonical、robots、社交元数据和结构化数据 |
| 埋点改动 | 事件名、触发时机、参数、身份、次数、顺序和传输结果 |
| 性能优化 | 相同环境下的前后基线、多个样本和明确阈值 |

适用的 ESLint、类型检查、单元测试和构建必须通过。任务前已经存在的失败只有在具备可复核基线、没有新增或恶化失败时，才可以标记为 `BASELINE_PASSED`，并必须在报告中披露原始非零结果。

### 8.2 证据

只有真实执行记录才能证明通过。证据至少包含：

- 命令、退出码和脱敏摘要。
- RED 与 GREEN 的测试结果。
- E2E、视觉和专项质量门结果。
- 代码审查和分支评估结果。
- 参考截图、实际截图和差异图。
- 既有失败与新增失败的区分。

`evidence-index.json` 记录相对路径、证据类型、对应检查项、生产角色、SHA-256 和脱敏状态。

`delivery-report.md` 固定包含：

1. 终态和判定依据。
2. 用户需求与完成度。
3. 设计和计划批准状态。
4. 本次改动和任务前已有改动。
5. TDD、测试、E2E 和视觉结果。
6. 代码审查及 P0-P3。
7. Mock 与真实联调状态。
8. 未完成项和剩余风险。
9. 证据索引。
10. 任务复盘。

## 9. Figma、Storybook 与视觉验收

### 9.1 Figma 能力选择

存在 Figma 链接时按以下优先级选择工具：

1. `figma_rest` MCP。
2. 已连接的官方 Figma 连接器。
3. 其他能够提供设计上下文、节点截图和素材的 Figma MCP。

同级存在多个有效候选时询问用户。缺少结构化上下文、节点截图、素材或权限时进入 `WAITING_USER`，不得只凭截图猜测不可见的设计值。

Figma 任务必须同时使用：

- `figma-implement-design`
- `frontend-component-delivery`
- `storybook-visual-validation`

### 9.2 Storybook 适用性

- 新增或修改可复用组件时，必须提供对应 Story。
- Story 覆盖设计中实际存在的默认、交互、禁用、加载、错误和响应式状态。
- 页面级组合且不修改可复用组件时，可以直接在真实页面执行视觉验收。
- 仓库缺少 Storybook 且任务要求组件级验收时，必须在计划中请求引入依赖；用户不批准则任务为 `BLOCKED`。

### 9.3 样式与截图门禁

Figma 提供的字体家族、字号、字重、行高、颜色、尺寸、间距、圆角、边框、阴影和布局必须与实现后的 computed style 一致。

截图比较只允许为跨平台抗锯齿和栅格化噪声提供小范围容差；默认最大差异率为 `0.1%`。以下错误不能被容差豁免：

- 元素缺失或多余。
- 布局错位、溢出或错误裁剪。
- 字体、字号、颜色或间距不符。
- 交互状态错误。
- 素材内容或来源错误。

没有 Figma 或 UI 参考时跳过视觉真相源对比，但仍执行需求适用的功能和可访问性验证。

## 10. 权限、安全与失败终态

### 10.1 Git 只读

TT Flow 交付工作流只允许 `git status`、`git diff`、`git log`、`git show`、`git merge-base` 等只读命令。

禁止执行：

- `git add`、`commit`、`push`。
- 创建、切换或删除分支。
- `stash`、`reset`、`restore`、`clean`。
- `merge`、`rebase`、`cherry-pick`、`revert`。
- `fetch`、`pull`、tag 和 worktree 操作。

### 10.2 文件、依赖与外部副作用

- 只修改获批范围内的目标应用和直接依赖的前端共享包。
- 依赖新增、升级、删除和锁文件变化必须写入实施计划。
- 不得混用包管理器或生成新的锁文件类型。
- 删除、移动或重命名文件必须逐项获批。
- 不得覆盖或清理用户已有改动。
- 不创建或修改包含真实凭证的 `.env*`。
- 密码、token、Cookie、支付信息和个人敏感数据不得写入证据。
- 线上写入、消息发送和真实交易只有在计划明确列出环境、账号、次数、金额或数据范围后才允许执行。
- 外部操作结果未知时不得盲目重试，进入 `WAITING_USER` 并先对账。

本插件提供的是 Codex 受控工作流约束，不宣称具备操作系统级工具拦截或安全隔离能力。

### 10.3 状态与终态

持久工作状态保持精简：

- `DESIGNING`
- `PLANNING`
- `IMPLEMENTING`
- `VALIDATING`
- `REVIEWING`
- `WAITING_USER`
- `FINALIZING`

终态只有：

| 终态 | 条件 |
|---|---|
| `COMPLETED` | 批准范围全部完成，适用门禁通过，P0-P2 清零，证据完整 |
| `PARTIAL` | 用户明确接受仍存在的未完成项或 P0-P2，不得描述为完整完成 |
| `BLOCKED` | 缺少资料、权限、能力或真实联调，用户明确选择结束 |
| `CANCELLED` | 用户取消，所有子任务、进程和外部操作已经安全停止或对账 |

需要用户输入时保持 `WAITING_USER`，不能因等待时间过长自动改成 `BLOCKED`。

## 11. 插件自身测试与验收标准

### 11.1 Skill 测试

每个 Skill 至少覆盖：

- 明确请求应触发。
- 间接表达同一目标时应触发。
- 输入不完整时应询问用户。
- 无关请求不应触发。
- 不能虚构数据或扩大权限的边界场景。

自研 Skill 必须保留 RED 基线和使用 Skill 后的 GREEN 结果。

### 11.2 脚本测试

脚本测试覆盖：

- 框架、workspace 和包管理器识别。
- detached HEAD、非 Git 仓库和多应用冲突。
- 文档与审批状态校验。
- 整分支提交、暂存、未暂存和未跟踪改动采集。
- 视觉差异通过、失败、尺寸不符和无效图片。
- 敏感信息、缺失证据和哈希不符。

### 11.3 集成 fixtures

提供最小 Vue、Nuxt、React 和 Next.js fixture，验证：

- 技术栈识别。
- 双审批阻断。
- TDD 流程。
- 多智能体角色隔离。
- Playwright 和条件质量门。
- 代码审查、分支评估和交付报告。

### 11.4 插件验收标准

TT Flow v3 只有满足以下条件才能交付：

1. `.codex-plugin/plugin.json` 和全部 Skill 通过官方 validator。
2. 主入口、专项 Skill 和九个方法论 Skill 能被限定名正确调用。
3. 所有开源 Skill 具有固定版本、commit、许可证、校验值和修改记录。
4. 所有自研 Skill 完成 RED-GREEN 测试。
5. Vue、Nuxt、React 和 Next.js fixture 完成全流程验证。
6. 设计或计划未批准时不能进入编码。
7. 多智能体适用角色相互隔离，独立任务能够并行。
8. 受控流程拒绝 Git 写操作、越界文件和未批准依赖。
9. TDD、Playwright、Figma/Storybook、专项质量门和代码审查规则可验证。
10. `COMPLETED` 只能在适用门禁通过且 P0-P2 清零时产生。
11. `pnpm verify`、ESLint、类型检查、单元测试和构建全部通过，或已有失败满足明确的 `BASELINE_PASSED` 条件。
12. 不遗留未声明的缓存、凭证、测试数据、浏览器或后台进程。

## 12. 实施顺序

设计最终批准后，按以下顺序实施：

1. 使用官方 `plugin-creator` 创建最小插件外壳。
2. 建立来源、许可证和 Skill validator。
3. 逐个引入并验证九个 Superpowers Skill。
4. 引入并适配开源 Figma 与 Playwright Skill。
5. 使用 `$skill-creator` 逐个创建和验证自研 Skill。
6. 按 TDD 实现五个确定性辅助脚本。
7. 建立四技术栈 fixtures 和端到端流程测试。
8. 运行完整插件验证并生成交付报告。

## 13. 已定决策

- v3 采用 Skill-first 架构，不建设脚本控制平面、后台服务或任务控制台。
- v3 默认没有自有 MCP 和 app；外部工具依赖由具体 Skill 声明。
- v3 只处理已有前端 Git 仓库，不创建新项目。
- TT Flow 交付工作流内 Git 只读，不提交、不推送、不切分支、不创建 worktree。
- 编码前必须完成设计审批和计划包审批。
- 可执行改动必须遵循严格 TDD。
- 完整交付依赖多智能体角色隔离，不能由同一个智能体同时实施、验收和审查。
- `COMPLETED` 只能在适用门禁通过、P0-P2 清零且证据完整时产生。
- 无法验证批准、权限、资料或能力时进入 `WAITING_USER`，不能静默降级。

## 14. 待确认事项

以下事项不阻塞本设计批准，但会影响后续实施计划：

1. 插件自身是否允许开发代理在当前仓库执行 Git commit。TT Flow 运行时禁止 Git 写操作，但本插件开发过程可能仍需要普通开发提交策略。
2. Codex 插件 validator 的具体命令和输出格式需要在实施阶段确认，并写入 `pnpm verify`。
3. `figma_rest` MCP、官方 Figma 连接器和其他 Figma MCP 的实际工具名与可用字段需要在实施阶段用当前 Codex 环境验证。
4. 多智能体工具的实际版本和可用参数需要以运行时工具列表为准，Skill 文档只定义行为约束。
5. Open Design 与 Microsoft Playwright CLI Skill 的固定 commit、文件哈希和许可证文本需要在引入时写入 `UPSTREAM.json` 与 `THIRD_PARTY_NOTICES.md`。
