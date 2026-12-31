// The real Java compiler, started in Node for the tests.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { callJava, compileJava } from '../src/engines/java.js';

const teavm = new URL('../node_modules/@live-codes/java-wasm/dist/teavm/', import.meta.url), { load } = await import(new URL('compiler.wasm-runtime.js', teavm)), bin = f => new Int8Array(fs.readFileSync(new URL(f, teavm)));
const javac = await compileJava({ load, wasm: fileURLToPath(new URL('compiler.wasm', teavm)), sdk: bin('compile-classlib-teavm.bin'), classes: bin('runtime-classlib-teavm.bin') }), names = fileURLToPath(new URL('compiler.wasm-deobfuscator.wasm', teavm));
export const java = (code, given, tests) => callJava(load, { ...javac(code, given, tests), names })(code, given, tests);
