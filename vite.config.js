import { defineConfig } from 'vite';
import { cpSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'copy-static-project-images',
      closeBundle() {
        const root = resolve(import.meta.dirname);
        const out = resolve(root, 'dist');
        for (const entry of ['Combi', 'Tetra', 'Combi.jpeg', 'Tetra1.jpeg', 'Tetra2.jpeg', 'Tetra3.jpeg']) {
          const source = resolve(root, entry);
          if (existsSync(source)) cpSync(source, resolve(out, entry), { recursive: true });
        }
      }
    }
  ]
});
