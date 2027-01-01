// The time limit is for the player's program. Building Java or TypeScript can take long on a phone.
import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { ask } from '../src/runner.js';

let work = {}; // ms of work after a worker has started
globalThis.document = { baseURI: 'http://x/' };
globalThis.Worker = class {
  postMessage({ id, kind }) { const say = (m, ms) => setTimeout(() => this.gone || this.onmessage({ data: { id, ...m } }), ms); say({ started: true }, 10); say({ result: kind }, 10 + work[kind]); }
  terminate() { this.gone = true; }
};
const answer = async (kind, ms) => { let got; ask(kind, {}).then(r => { got = r; }, e => { got = e.message; }); for (let t = 0; t < ms && got === undefined; t += 100) { mock.timers.tick(100); await null; await null; await null; await null; } return got; };

test('a slow phone may build for half a minute, but an endless program stops after 5 seconds', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  work = { javac: 30000, java: 1000, tsc: 30000, js: 1000, python: 30000 };
  assert.equal(await answer('java', 40000), 'java'); assert.equal(await answer('ts', 40000), 'js');
  work.java = work.js = 30000; for (const kind of ['java', 'ts', 'python']) assert.match(await answer(kind, 40000), /more than 5 seconds/, kind);
  work.javac = 1e6; assert.match(await answer('java', 100000), /too long to start/); mock.timers.reset();
});
