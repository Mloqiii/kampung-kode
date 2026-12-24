export default {
  base: './', // relative paths let the built site work from any folder, such as /kampung-kode/ on GitHub Pages
  resolve: { alias: { stream: new URL('./src/engines/no-stream.js', import.meta.url).pathname.replace(/^\/(\w:)/, '$1') } },
  worker: { format: 'es' },
  optimizeDeps: { include: ['sql.js', 'wasmoon', 'typescript', 'JSCPP'], exclude: ['pyodide'] }, // known up front, so the dev server does not reload mid-game
};
