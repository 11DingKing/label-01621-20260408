# Markdown Desktop Editor

一个本地个人离线使用的 Markdown 桌面编辑器，基于 Electron + React + TypeScript + Vite 构建。

---

## How to Run

### 方式一：一键脚本（推荐）

项目提供了跨平台的一键启动脚本，自动完成依赖安装和应用启动。

**macOS / Linux:**

```bash
# 一键启动开发模式（默认）
./start.sh

# 或指定命令
./start.sh dev       # 启动开发模式
./start.sh build     # 构建桌面应用
./start.sh install   # 仅安装依赖
./start.sh test      # 运行测试
./start.sh clean     # 清理构建产物
./start.sh help      # 显示帮助
```

**Windows:**

```cmd
:: 一键启动开发模式（默认）
start.bat

:: 或指定命令
start.bat dev        :: 启动开发模式
start.bat build      :: 构建桌面应用
start.bat install    :: 仅安装依赖
start.bat test       :: 运行测试
start.bat clean      :: 清理构建产物
start.bat help       :: 显示帮助
```

### 方式二：手动运行

```bash
# 进入项目目录
cd desktop

# 安装依赖
npm install

# 启动开发服务器（Web 模式 + Electron）
npm run dev

# 启动 Electron 开发模式
npm run electron:dev

# 构建生产版本
npm run build
```

### 方式三：构建桌面应用

```bash
cd desktop

# 安装依赖
npm install

# 构建桌面应用（会生成 .dmg / .exe / .AppImage）
npm run build
```

构建产物位于 `desktop/release` 目录。

---

## Services

| 服务名称 | 端口 | 描述 |
|---------|------|------|
| desktop | 3000 | Markdown 编辑器开发服务器 |

### 访问地址

- **Web 预览版**: http://localhost:8081
- **Electron 桌面版**: 运行 `npm run electron:dev` 后自动打开

---

## 测试账号

本应用为本地离线应用，无需登录账号。

---

## 题目内容

### 用户需求

> 请实现一个本地个人离线使用的 markdown 桌面应用

### 技术栈要求

- Ant Design 6.x (当前稳定版)
- TypeScript
- React 18
- Electron 28
- Vite 5
- npm
- ESLint

---

## 功能特性

### 核心功能

- ✅ **Markdown 实时编辑与预览** - 支持 GFM 语法
- ✅ **多视图模式** - 编辑模式 / 预览模式 / 分屏模式
- ✅ **文件管理** - 新建、打开、保存、另存为
- ✅ **文件夹工作区** - 支持打开文件夹浏览文件树
- ✅ **多标签页** - 同时编辑多个文件
- ✅ **主题切换** - 明亮 / 暗黑主题
- ✅ **导出功能** - 导出为 HTML（所见即所得，与预览样式完全一致）

### 编辑器功能

- ✅ 语法高亮
- ✅ 行号显示
- ✅ 代码块高亮
- ✅ 自动补全括号
- ✅ 撤销/重做

### 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl/Cmd + N` | 新建文件 |
| `Ctrl/Cmd + O` | 打开文件 |
| `Ctrl/Cmd + Shift + O` | 打开文件夹 |
| `Ctrl/Cmd + S` | 保存文件 |
| `Ctrl/Cmd + Shift + S` | 另存为 |
| `Ctrl/Cmd + Shift + E` | 导出 HTML |
| `Ctrl/Cmd + 1` | 编辑模式 |
| `Ctrl/Cmd + 2` | 预览模式 |
| `Ctrl/Cmd + 3` | 分屏模式 |
| `Ctrl/Cmd + B` | 切换侧边栏 |

---

## 项目结构

```
├── docs/                          # 项目文档
│   └── project_design.md          # 设计文档
├── desktop/                       # Electron 桌面应用
│   ├── src/
│   │   ├── main/                  # Electron 主进程
│   │   │   ├── index.ts           # 主进程入口
│   │   │   ├── ipc.ts             # IPC 处理器 + HTML 导出
│   │   │   ├── menu.ts            # 菜单配置
│   │   │   └── logger.ts          # 主进程日志
│   │   ├── preload/               # 预加载脚本
│   │   │   └── index.ts
│   │   ├── renderer/              # React 渲染进程
│   │   │   ├── components/        # 组件
│   │   │   ├── layouts/           # 布局
│   │   │   ├── stores/            # 状态管理
│   │   │   ├── styles/            # 样式
│   │   │   ├── types/             # 类型定义
│   │   │   ├── utils/             # 工具函数（含日志）
│   │   │   ├── App.tsx
│   │   │   └── main.tsx
│   │   └── test/                  # 测试文件（181 个测试用例）
│   │       ├── setup.ts           # 测试配置
│   │       ├── utils/             # 工具函数测试
│   │       ├── stores/            # 状态管理测试
│   │       └── components/        # 组件测试
│   ├── electron/                  # Electron 类型定义
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── vitest.config.ts           # 测试配置
├── scripts/                       # 启动脚本
├── .gitignore
└── README.md
```

---

## 技术架构

### 前端技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Electron | ^28.1.3 | 桌面应用框架 |
| React | ^18.2.0 | UI 框架 |
| TypeScript | ^5.3.3 | 类型安全 |
| Vite | ^5.0.12 | 构建工具 |
| Ant Design | ^6.1.0 | UI 组件库 |
| Zustand | ^4.4.7 | 状态管理 |
| CodeMirror | ^6 | 代码编辑器 |
| react-markdown | ^9.0.1 | Markdown 渲染 |
| react-syntax-highlighter | ^15.5.0 | 代码高亮 |
| Vitest | ^1.2.2 | 测试框架 |
| @testing-library/react | ^14.2.0 | React 测试工具 |

### 架构特点

- **主进程与渲染进程分离** - 安全的进程间通信
- **Context Isolation** - 启用上下文隔离保障安全
- **模块化设计** - 清晰的组件、状态、工具函数分层
- **主题系统** - CSS 变量实现明暗主题切换
- **持久化存储** - 使用 localStorage 保存用户设置

---

## 开发说明

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 开发命令

```bash
# 安装依赖
npm install

# 启动 Web 开发服务器
npm run dev

# 启动 Electron 开发模式
npm run electron:dev

# 代码检查
npm run lint

# 代码检查并修复
npm run lint:fix

# 运行测试
npm run test

# 运行测试（监听模式）
npm run test:watch

# 运行测试（带覆盖率）
npm run test:coverage

# 构建生产版本
npm run build
```

### 测试说明

项目使用 **Vitest** 作为测试框架，配合 **@testing-library/react** 进行组件测试。

测试文件位于 `src/test/` 目录，包括：

- `utils/` - 工具函数测试
  - `markdown.test.ts` - Markdown 工具函数测试
  - `file.test.ts` - 文件操作工具测试
  - `logger.test.ts` - 日志工具测试
- `stores/` - 状态管理测试
  - `editorStore.test.ts` - 编辑器状态测试
  - `settingsStore.test.ts` - 设置状态测试
  - `fileStore.test.ts` - 文件状态测试
- `components/` - 组件测试
  - `FileTree.test.tsx` - 文件树组件测试
  - `Preview.test.tsx` - 预览组件测试
  - `Sidebar.test.tsx` - 侧边栏组件测试
  - `StatusBar.test.tsx` - 状态栏组件测试
  - `TabBar.test.tsx` - 标签栏组件测试
  - `Toolbar.test.tsx` - 工具栏组件测试
- `main/` - 主进程测试
  - `logger.test.ts` - 主进程日志测试

### 日志系统

项目内置了完整的日志系统：

**主进程日志** (`src/main/logger.ts`)
- 输出到控制台和文件
- 日志文件保存在用户数据目录的 `logs/` 文件夹
- 按日期分割日志文件

**渲染进程日志** (`src/renderer/utils/logger.ts`)
- 输出到浏览器控制台
- 支持 localStorage 持久化
- 提供按级别和模块过滤功能

日志级别：`DEBUG` < `INFO` < `WARN` < `ERROR`

### 构建产物

构建后会在 `release/` 目录生成对应平台的安装包：

- **macOS**: `.dmg` (支持 Intel 和 Apple Silicon)
- **Windows**: `.exe` (NSIS 安装程序)
- **Linux**: `.AppImage` (支持 x64 和 arm64)

---

## License

MIT License
