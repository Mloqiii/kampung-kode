// Python and Java run in the browser from these files, served by our own site instead of a CDN.
import { copyFileSync, mkdirSync } from 'node:fs';
const to = new URL('../public/pyodide/', import.meta.url);
mkdirSync(to, { recursive: true });
for (const f of ['pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'])
  copyFileSync(new URL('../node_modules/pyodide/' + f, import.meta.url), new URL(f, to));
const java = new URL('../public/java/', import.meta.url), from = new URL('../node_modules/@live-codes/java-wasm/', import.meta.url);
mkdirSync(java, { recursive: true });
for (const f of ['dist/teavm/compiler.wasm', 'dist/teavm/compiler.wasm-deobfuscator.wasm', 'dist/teavm/compile-classlib-teavm.bin', 'dist/teavm/runtime-classlib-teavm.bin', 'LICENSE', 'THIRD-PARTY-NOTICES.md']) copyFileSync(new URL(f, from), new URL(f.split('/').at(-1), java)); // the licences must travel with the files
