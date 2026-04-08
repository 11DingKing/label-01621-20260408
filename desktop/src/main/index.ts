import { app, BrowserWindow, Menu, shell } from 'electron';
import { join } from 'path';
import { registerIpcHandlers } from './ipc';
import { createApplicationMenu } from './menu';
import { logger } from './logger';

// 禁用硬件加速以避免某些系统上的渲染问题
// app.disableHardwareAcceleration();

// 环境变量
process.env.DIST_ELECTRON = join(__dirname, '..');
process.env.DIST = join(process.env.DIST_ELECTRON, '../dist');
process.env.VITE_PUBLIC = process.env.VITE_DEV_SERVER_URL
  ? join(process.env.DIST_ELECTRON, '../public')
  : process.env.DIST;

let mainWindow: BrowserWindow | null = null;

/**
 * 创建主窗口
 */
function createWindow(): void {
  logger.info('Main', '创建主窗口');

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    title: 'Markdown Editor',
    icon: join(process.env.VITE_PUBLIC!, 'icon.png'),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
    show: false,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    trafficLightPosition: { x: 16, y: 16 },
  });

  // 窗口准备好后显示，避免白屏闪烁
  mainWindow.on('ready-to-show', () => {
    logger.info('Main', '窗口准备就绪');
    mainWindow?.show();
  });

  // 处理外部链接
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:') || url.startsWith('http:')) {
      logger.debug('Main', '打开外部链接', { url });
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // 加载页面
  if (process.env.VITE_DEV_SERVER_URL) {
    logger.info('Main', '开发模式，加载开发服务器', { url: process.env.VITE_DEV_SERVER_URL });
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    // 开发模式下可通过菜单或快捷键 (Cmd+Option+I / Ctrl+Shift+I) 打开开发者工具
    // mainWindow.webContents.openDevTools();
  } else {
    const indexPath = join(process.env.DIST!, 'index.html');
    logger.info('Main', '生产模式，加载本地文件', { path: indexPath });
    mainWindow.loadFile(indexPath);
  }

  // 窗口关闭时清理引用
  mainWindow.on('closed', () => {
    logger.info('Main', '窗口已关闭');
    mainWindow = null;
  });

  // 监听渲染进程错误
  mainWindow.webContents.on('render-process-gone', (event, details) => {
    logger.error('Main', '渲染进程崩溃', { reason: details.reason, exitCode: details.exitCode });
  });

  mainWindow.webContents.on('unresponsive', () => {
    logger.warn('Main', '渲染进程无响应');
  });

  mainWindow.webContents.on('responsive', () => {
    logger.info('Main', '渲染进程恢复响应');
  });
}

/**
 * 应用初始化
 */
app.whenReady().then(() => {
  logger.info('Main', '应用初始化', {
    version: app.getVersion(),
    platform: process.platform,
    arch: process.arch,
    nodeVersion: process.versions.node,
    electronVersion: process.versions.electron,
  });

  // 创建应用菜单
  const menu = createApplicationMenu();
  Menu.setApplicationMenu(menu);
  logger.debug('Main', '应用菜单已创建');

  // 注册 IPC 处理器
  registerIpcHandlers();

  // 创建窗口
  createWindow();

  // macOS 点击 dock 图标时重新创建窗口
  app.on('activate', () => {
    logger.debug('Main', '应用激活');
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// 所有窗口关闭时退出应用（除了 macOS）
app.on('window-all-closed', () => {
  logger.info('Main', '所有窗口已关闭');
  if (process.platform !== 'darwin') {
    logger.info('Main', '应用退出');
    app.quit();
  }
});

// 安全性：阻止新窗口创建
app.on('web-contents-created', (_, contents) => {
  contents.on('will-navigate', (event) => {
    event.preventDefault();
  });
});

// 监听未捕获的异常
process.on('uncaughtException', (error) => {
  logger.error('Main', '未捕获的异常', { error: error.message, stack: error.stack });
});

process.on('unhandledRejection', (reason) => {
  logger.error('Main', '未处理的 Promise 拒绝', { reason });
});

// 导出主窗口引用供其他模块使用
export function getMainWindow(): BrowserWindow | null {
  return mainWindow;
}
