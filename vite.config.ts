import { defineConfig } from 'vite'
import path from 'path'
import fs from 'fs'
import { globSync } from 'glob'
import dts from 'vite-plugin-dts'
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  plugins: [
    ...(command === 'serve' ? [react()] : []), // React-плагин только в dev
    dts({
      include: ['src/BottomSheet', 'src/global.d.ts'],
      insertTypesEntry: true,
      outDir: 'dist',
      afterBuild: () => {
        // Удаляем все .map файлы после сборки типов
        const maps = globSync('dist/**/*.map')
        for (const file of maps) fs.rmSync(file, { force: true })


        // Переносим все файлы из dist/BottomSheet в dist/
        const bottomSheetPath = path.resolve('dist/BottomSheet')
        if (fs.existsSync(bottomSheetPath)) {
          const files = fs.readdirSync(bottomSheetPath)
          for (const file of files) {
            fs.renameSync(
              path.join(bottomSheetPath, file),
              path.resolve('dist', file)
            )
          }
          fs.rmSync(bottomSheetPath, { recursive: true, force: true })
        }
      },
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
