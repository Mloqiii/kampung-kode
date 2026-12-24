// Python runs in the browser from these files, served by our own site instead of a CDN.
import { copyFileSync, mkdirSync } from 'node:fs';
const to = new URL('../public/pyodide/', import.meta.url);
mkdirSync(to, { recursive: true });
for (const f of ['pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'])
  copyFileSync(new URL('../node_modules/pyodide/' + f, import.meta.url), new URL(f, to));
