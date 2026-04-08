/**
 * Vitest 测试设置文件
 */

import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock window.electronAPI
Object.defineProperty(window, 'electronAPI', {
  value: {
    file: {
      read: vi.fn(),
      write: vi.fn(),
      readDir: vi.fn(),
      exists: vi.fn(),
    },
    dialog: {
      openFile: vi.fn(),
      openFolder: vi.fn(),
      saveFile: vi.fn(),
      exportHtml: vi.fn(),
    },
    app: {
      getVersion: vi.fn().mockResolvedValue({ version: '1.0.0' }),
    },
    window: {
      minimize: vi.fn(),
      maximize: vi.fn(),
      close: vi.fn(),
    },
    onMenuCommand: vi.fn().mockReturnValue(() => {}),
  },
  writable: true,
});

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Suppress console errors during tests
vi.spyOn(console, 'error').mockImplementation(() => {});
vi.spyOn(console, 'warn').mockImplementation(() => {});
