import { defineConfig } from 'vite'
import path from 'path'
import dts from 'vite-plugin-dts'
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  plugins: [
    ...(command === 'serve' ? [react()] : []), // React-плагин только в dev
    dts({
      include: ['src/BottomSheet'],
      insertTypesEntry: true,
    }),
    cssInjectedByJsPlugin(),
  ],
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/BottomSheet/index.ts'),
      name: 'BottomSheet',
      fileName: 'index',
      formats: ['es', 'cjs'],
    },
    rollupOptions: {
      external: (id) =>
        /^react($|\/)/.test(id) || /^react-dom($|\/)/.test(id),
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
      },
    },
    emptyOutDir: true,
    sourcemap: false,
  },
}))
