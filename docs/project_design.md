# Markdown 桌面编辑器 - 项目设计文档

## 1. 系统架构

```mermaid
flowchart TD
    subgraph Electron["Electron 应用"]
        Main["主进程 Main Process"]
        Preload["预加载脚本 Preload"]
        Renderer["渲染进程 Renderer"]
    end
    
    subgraph MainProcess["主进程模块"]
        FileSystem["文件系统操作"]
        WindowManager["窗口管理"]
        MenuManager["菜单管理"]
        DialogManager["对话框管理"]
    end
    
    subgraph RendererProcess["渲染进程模块"]
        ReactApp["React 应用"]
        AntDesign["Ant Design UI"]
        MarkdownEditor["Markdown 编辑器"]
        MarkdownPreview["Markdown 预览"]
        FileTree["文件树组件"]
        ThemeManager["主题管理"]
    end
    
    subgraph StateManagement["状态管理 Zustand"]
        EditorStore["编辑器状态"]
        FileStore["文件状态"]
        SettingsStore["设置状态"]
    end
    
    Main --> FileSystem
    Main --> WindowManager
    Main --> MenuManager
    Main --> DialogManager
    
    Main <--> |IPC| Preload
    Preload <--> |Context Bridge| Renderer
    
    Renderer --> ReactApp
    ReactApp --> AntDesign
    ReactApp --> MarkdownEditor
    ReactApp --> MarkdownPreview
    ReactApp --> FileTree
    ReactApp --> ThemeManager
    
    ReactApp --> StateManagement
```

## 2. 数据流架构

```mermaid
flowchart LR
    subgraph User["用户操作"]
        Edit["编辑文档"]
        Open["打开文件"]
        Save["保存文件"]
        Export["导出文档"]
    end
    
    subgraph IPC["IPC 通信"]
        Request["渲染进程请求"]
        Response["主进程响应"]
    end
    
    subgraph FileOps["文件操作"]
        Read["读取文件"]
        Write["写入文件"]
        List["列出目录"]
    end
    
    Edit --> EditorStore["编辑器 Store"]
    Open --> Request --> Read --> Response --> FileStore["文件 Store"]
    Save --> Request --> Write --> Response
    Export --> Request --> Write --> Response
    
    FileStore --> EditorStore
    EditorStore --> Preview["实时预览"]
```

## 3. 项目结构

```
desktop/
├── src/
│   ├── main/                    # Electron 主进程
│   │   ├── index.ts            # 主进程入口
│   │   ├── ipc.ts              # IPC 处理器
│   │   ├── menu.ts             # 菜单配置
│   │   └── fileSystem.ts       # 文件系统操作
│   ├── preload/                 # 预加载脚本
│   │   └── index.ts            # 暴露 API 到渲染进程
│   └── renderer/                # React 渲染进程
│       ├── components/          # 通用组件
│       │   ├── Editor/         # 编辑器组件
│       │   ├── Preview/        # 预览组件
│       │   ├── FileTree/       # 文件树组件
│       │   ├── Toolbar/        # 工具栏组件
│       │   └── StatusBar/      # 状态栏组件
│       ├── layouts/             # 布局组件
│       │   └── MainLayout.tsx
│       ├── stores/              # Zustand 状态管理
│       │   ├── editorStore.ts
│       │   ├── fileStore.ts
│       │   └── settingsStore.ts
│       ├── styles/              # 样式文件
│       │   ├── variables.scss
│       │   ├── global.scss
│       │   └── themes/
│       ├── utils/               # 工具函数
│       │   ├── markdown.ts
│       │   └── file.ts
│       ├── types/               # TypeScript 类型定义
│       │   └── index.ts
│       ├── App.tsx
│       └── main.tsx
├── electron/
│   └── electron-env.d.ts
├── public/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── .eslintrc.cjs
└── Dockerfile
```

## 4. 核心功能模块

### 4.1 文件管理
| 功能 | 描述 | 快捷键 |
|------|------|--------|
| 新建文件 | 创建新的 Markdown 文件 | Ctrl/Cmd + N |
| 打开文件 | 打开本地 Markdown 文件 | Ctrl/Cmd + O |
| 打开文件夹 | 打开整个文件夹作为工作区 | Ctrl/Cmd + Shift + O |
| 保存文件 | 保存当前文件 | Ctrl/Cmd + S |
| 另存为 | 将当前文件另存为新文件 | Ctrl/Cmd + Shift + S |

### 4.2 编辑功能
| 功能 | 描述 | 快捷键 |
|------|------|--------|
| 撤销 | 撤销上一步操作 | Ctrl/Cmd + Z |
| 重做 | 重做上一步撤销的操作 | Ctrl/Cmd + Shift + Z |
| 查找 | 在当前文档中查找 | Ctrl/Cmd + F |
| 替换 | 查找并替换 | Ctrl/Cmd + H |

### 4.3 视图功能
| 功能 | 描述 |
|------|------|
| 编辑模式 | 仅显示编辑器 |
| 预览模式 | 仅显示预览 |
| 分屏模式 | 左编辑右预览 |
| 主题切换 | 明亮/暗黑主题 |
| 侧边栏切换 | 显示/隐藏文件树 |

### 4.4 导出功能
| 格式 | 描述 |
|------|------|
| HTML | 导出为独立 HTML 文件 |
| PDF | 导出为 PDF 文档（通过打印） |

## 5. IPC 接口清单

### 5.1 文件操作 API

| 频道名称 | 方向 | 参数 | 返回值 | 描述 |
|----------|------|------|--------|------|
| `file:read` | Renderer → Main | `{ path: string }` | `{ content: string }` | 读取文件内容 |
| `file:write` | Renderer → Main | `{ path: string, content: string }` | `{ success: boolean }` | 写入文件内容 |
| `file:readDir` | Renderer → Main | `{ path: string }` | `{ files: FileNode[] }` | 读取目录结构 |
| `dialog:openFile` | Renderer → Main | - | `{ path: string, content: string } \| null` | 打开文件对话框 |
| `dialog:openFolder` | Renderer → Main | - | `{ path: string } \| null` | 打开文件夹对话框 |
| `dialog:saveFile` | Renderer → Main | `{ content: string, defaultPath?: string }` | `{ path: string } \| null` | 保存文件对话框 |
| `file:exists` | Renderer → Main | `{ path: string }` | `{ exists: boolean }` | 检查文件是否存在 |

### 5.2 应用操作 API

| 频道名称 | 方向 | 参数 | 返回值 | 描述 |
|----------|------|------|--------|------|
| `app:getVersion` | Renderer → Main | - | `{ version: string }` | 获取应用版本 |
| `window:minimize` | Renderer → Main | - | - | 最小化窗口 |
| `window:maximize` | Renderer → Main | - | - | 最大化/还原窗口 |
| `window:close` | Renderer → Main | - | - | 关闭窗口 |

## 6. UI/UX 设计规范

### 6.1 色彩系统

#### 明亮主题 (Light Theme)
| 用途 | 色值 | 说明 |
|------|------|------|
| 主色调 | `#1677ff` | Ant Design 默认蓝色 |
| 背景色 | `#f5f5f5` | 页面背景 |
| 卡片背景 | `#ffffff` | 卡片、面板背景 |
| 边框色 | `#d9d9d9` | 分割线、边框 |
| 文字主色 | `#000000d9` | 主要文字 |
| 文字次色 | `#00000073` | 次要文字 |
| 成功色 | `#52c41a` | 成功状态 |
| 警告色 | `#faad14` | 警告状态 |
| 错误色 | `#ff4d4f` | 错误状态 |

#### 暗黑主题 (Dark Theme)
| 用途 | 色值 | 说明 |
|------|------|------|
| 主色调 | `#1677ff` | 保持一致 |
| 背景色 | `#141414` | 页面背景 |
| 卡片背景 | `#1f1f1f` | 卡片、面板背景 |
| 边框色 | `#434343` | 分割线、边框 |
| 文字主色 | `#ffffffd9` | 主要文字 |
| 文字次色 | `#ffffff73` | 次要文字 |

### 6.2 字体规范

| 类型 | 字体族 | 大小 | 行高 |
|------|--------|------|------|
| 标题 H1 | System Font | 24px | 32px |
| 标题 H2 | System Font | 20px | 28px |
| 标题 H3 | System Font | 16px | 24px |
| 正文 | System Font | 14px | 22px |
| 代码 | Consolas, Monaco, monospace | 13px | 20px |
| 辅助文字 | System Font | 12px | 20px |

### 6.3 间距系统

基础单位：4px

| 级别 | 值 | 应用场景 |
|------|-----|----------|
| xs | 4px | 紧凑元素间距 |
| sm | 8px | 相关元素间距 |
| md | 16px | 组件内部间距 |
| lg | 24px | 区块间距 |
| xl | 32px | 大区块间距 |

### 6.4 圆角规范

| 类型 | 值 | 应用场景 |
|------|-----|----------|
| 小圆角 | 4px | 按钮、输入框 |
| 中圆角 | 8px | 卡片、弹窗 |
| 大圆角 | 12px | 大型容器 |

### 6.5 阴影规范

```scss
// 一级阴影 - 卡片悬浮
$shadow-1: 0 2px 8px rgba(0, 0, 0, 0.08);

// 二级阴影 - 下拉菜单
$shadow-2: 0 4px 16px rgba(0, 0, 0, 0.12);

// 三级阴影 - 弹窗
$shadow-3: 0 8px 24px rgba(0, 0, 0, 0.16);
```

## 7. 组件设计

### 7.1 主布局结构

```
+------------------------------------------------------------------+
|                         标题栏 (Title Bar)                         |
+----------+-------------------------------------------------------+
|          |                    工具栏 (Toolbar)                     |
|  文件树   +-------------------------------------------------------+
|  (File   |                                                       |
|   Tree)  |     编辑器 (Editor)      |      预览 (Preview)         |
|          |                         |                              |
|          |                         |                              |
|          |                         |                              |
|          |                         |                              |
+----------+-------------------------------------------------------+
|                         状态栏 (Status Bar)                        |
+------------------------------------------------------------------+
```

### 7.2 交互反馈

| 交互类型 | 反馈方式 |
|----------|----------|
| 按钮悬停 | 背景色变化 + 轻微阴影 |
| 按钮点击 | 按下效果 + 涟漪动画 |
| 文件操作成功 | Message 提示（绿色） |
| 文件操作失败 | Message 提示（红色） |
| 加载状态 | Spin 组件 |
| 未保存标识 | 标题栏显示 * 号 |

## 8. 技术选型说明

| 技术 | 版本 | 用途 |
|------|------|------|
| Electron | ^28.0.0 | 桌面应用框架 |
| React | ^18.2.0 | UI 框架 |
| TypeScript | ^5.3.0 | 类型安全 |
| Vite | ^5.0.0 | 构建工具 |
| Ant Design | ^6.1.0 | UI 组件库 |
| @ant-design/icons | ^5.2.0 | 图标库 |
| Zustand | ^4.4.0 | 状态管理 |
| react-markdown | ^9.0.0 | Markdown 渲染 |
| remark-gfm | ^4.0.0 | GFM 语法支持 |
| react-syntax-highlighter | ^15.5.0 | 代码高亮 |
| @uiw/react-codemirror | ^4.21.0 | 代码编辑器 |
| sass | ^1.69.0 | CSS 预处理器 |
| ESLint | ^8.55.0 | 代码规范 |
