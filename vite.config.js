export default {
  base: './', // relative paths let the built site work from any folder, such as /kampung-kode/ on GitHub Pages
  worker: { format: 'es' },
  optimizeDeps: { include: ['sql.js', 'wasmoon'], exclude: ['pyodide'] }, // known up front, so the dev server does not reload mid-game
};
