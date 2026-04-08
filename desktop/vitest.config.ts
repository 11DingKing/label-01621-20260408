import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

const mockAliases: Record<string, string> = {
  'react-syntax-highlighter/dist/esm/styles/prism': resolve(__dirname, 'src/test/__mocks__/react-syntax-highlighter-styles.ts'),
  'react-syntax-highlighter': resolve(__dirname, 'src/test/__mocks__/react-syntax-highlighter.tsx'),
  'react-markdown': resolve(__dirname, 'src/test/__mocks__/react-markdown.tsx'),
  'remark-gfm': resolve(__dirname, 'src/test/__mocks__/remark-gfm.ts'),
  'rehype-raw': resolve(__dirname, 'src/test/__mocks__/rehype-raw.ts'),
  'marked': resolve(__dirname, 'src/test/__mocks__/marked.ts'),
  'antd/locale/zh_CN': resolve(__dirname, 'src/test/__mocks__/antd-locale.ts'),
  'antd': resolve(__dirname, 'src/test/__mocks__/antd.tsx'),
  '@ant-design/icons': resolve(__dirname, 'src/test/__mocks__/ant-design-icons.tsx'),
};

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    pool: 'forks',
    poolOptions: {
      forks: {
        execArgv: ['--max-old-space-size=4096'],
      },
    },
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    exclude: ['node_modules', 'dist', 'dist-electron'],
    alias: {
      '@': resolve(__dirname, 'src/renderer'),
      '@main': resolve(__dirname, 'src/main'),
      ...mockAliases,
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/*.config.*',
        'src/main/',
        'src/preload/',
      ],
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src/renderer'),
      '@main': resolve(__dirname, 'src/main'),
      ...mockAliases,
    },
  },
});
