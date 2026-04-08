import { Menu, MenuItemConstructorOptions, BrowserWindow, app } from 'electron';

/**
 * 向渲染进程发送菜单命令
 */
function sendMenuCommand(command: string): void {
  const window = BrowserWindow.getFocusedWindow();
  if (window) {
    window.webContents.send('menu-command', command);
  }
}

/**
 * 创建应用菜单
 */
export function createApplicationMenu(): Menu {
  const isMac = process.platform === 'darwin';

  const template: MenuItemConstructorOptions[] = [
    // macOS 应用菜单
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: 'about' as const, label: '关于 Markdown Editor' },
              { type: 'separator' as const },
              { role: 'services' as const, label: '服务' },
              { type: 'separator' as const },
              { role: 'hide' as const, label: '隐藏 Markdown Editor' },
              { role: 'hideOthers' as const, label: '隐藏其他' },
              { role: 'unhide' as const, label: '显示全部' },
              { type: 'separator' as const },
              { role: 'quit' as const, label: '退出 Markdown Editor' },
            ],
          },
        ]
      : []),

    // 文件菜单
    {
      label: '文件',
      submenu: [
        {
          label: '新建',
          accelerator: 'CmdOrCtrl+N',
          click: () => sendMenuCommand('file:new'),
        },
        {
          label: '打开文件...',
          accelerator: 'CmdOrCtrl+O',
          click: () => sendMenuCommand('file:open'),
        },
        {
          label: '打开文件夹...',
          accelerator: 'CmdOrCtrl+Shift+O',
          click: () => sendMenuCommand('file:openFolder'),
        },
        { type: 'separator' },
        {
          label: '保存',
          accelerator: 'CmdOrCtrl+S',
          click: () => sendMenuCommand('file:save'),
        },
        {
          label: '另存为...',
          accelerator: 'CmdOrCtrl+Shift+S',
          click: () => sendMenuCommand('file:saveAs'),
        },
        { type: 'separator' },
        {
          label: '导出为 HTML',
          accelerator: 'CmdOrCtrl+Shift+E',
          click: () => sendMenuCommand('file:exportHtml'),
        },
        { type: 'separator' },
        isMac ? { role: 'close', label: '关闭窗口' } : { role: 'quit', label: '退出' },
      ],
    },

    // 编辑菜单
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { role: 'delete', label: '删除' },
        { type: 'separator' },
        { role: 'selectAll', label: '全选' },
      ],
    },

    // 视图菜单
    {
      label: '视图',
      submenu: [
        {
          label: '编辑模式',
          accelerator: 'CmdOrCtrl+1',
          click: () => sendMenuCommand('view:editor'),
        },
        {
          label: '预览模式',
          accelerator: 'CmdOrCtrl+2',
          click: () => sendMenuCommand('view:preview'),
        },
        {
          label: '分屏模式',
          accelerator: 'CmdOrCtrl+3',
          click: () => sendMenuCommand('view:split'),
        },
        { type: 'separator' },
        {
          label: '切换侧边栏',
          accelerator: 'CmdOrCtrl+B',
          click: () => sendMenuCommand('view:toggleSidebar'),
        },
        { type: 'separator' },
        {
          label: '切换主题',
          accelerator: 'CmdOrCtrl+Shift+T',
          click: () => sendMenuCommand('view:toggleTheme'),
        },
        { type: 'separator' },
        { role: 'reload', label: '重新加载' },
        { role: 'forceReload', label: '强制重新加载' },
        { role: 'toggleDevTools', label: '开发者工具' },
        { type: 'separator' },
        { role: 'resetZoom', label: '重置缩放' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '切换全屏' },
      ],
    },

    // 帮助菜单
    {
      label: '帮助',
      submenu: [
        {
          label: 'Markdown 语法参考',
          click: () => sendMenuCommand('help:markdownGuide'),
        },
        {
          label: '快捷键列表',
          click: () => sendMenuCommand('help:shortcuts'),
        },
        { type: 'separator' },
        {
          label: '关于',
          click: () => sendMenuCommand('help:about'),
        },
      ],
    },
  ];

  return Menu.buildFromTemplate(template);
}
