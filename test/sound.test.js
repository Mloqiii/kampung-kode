import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, pitch, songs, triad } from '../src/sound/songs.js';
import { effects } from '../src/sound/sound.js';

test('every song has whole bars, one chord a bar, and only notes that belong in it', () => {
  for (const [id, s] of Object.entries(songs)) {
    const bars = s.notes.split('|').map(b => b.trim().split(/\s+/)), { chords, notes } = parse(s), scale = `${s.scale} ${s.extra ?? ''}`.trim().split(' ').map(pitch);
    assert.equal(bars.length, chords.length, id); assert.ok(bars.every(b => b.length === 8), id); assert.notEqual(bars[0][0], '-');
    for (const n of notes) { assert.ok(scale.includes(n.m % 12), `${id}: note ${n.m}`); assert.ok(n.m >= 60 && n.m <= 84, `${id}: too high or low`); }
    bars.forEach((b, i) => { assert.ok(s.bpm <= 80, `${id} is calm`); if (/[A-G]/.test(b[0])) { const t = triad(chords[i]).map(x => x % 12); assert.ok(t.includes(pitch(b[0])), `${id} bar ${i + 1}: ${b[0]} over ${chords[i]}`); } });
  }
});
test('every sound that the game asks for exists', async () => {
  const fs = await import('node:fs'), files = ['src/main.js', ...fs.readdirSync('src/ui').map(f => 'src/ui/' + f)], asked = new Set(files.flatMap(f => [...fs.readFileSync(f, 'utf8').matchAll(/(?:beep|sound)\(([^)]*)\)/g)].flatMap(m => [...m[1].matchAll(/(?<![=!]= )'([a-z]+)'/g)].map(x => x[1]))));
  assert.ok(asked.size > 15); assert.deepEqual([...asked].filter(x => !effects.includes(x)), []);
});
