// Original tunes, written for this game. One token is an eighth note: a note, - to hold it, . for silence.
// Every bar has 8 tokens and one chord. The player adds bass, soft chords and drums from the chords.
export const songs = {
  title: { name: 'Welcome to the kampung', bpm: 112, drums: 'march', lead: 'square', scale: 'D E F# G A B C#',
    chords: 'D A Bm G D A G A Bm G D A G A D D',
    notes: `D5 - F#5 A5 - F#5 A5 - | E5 - - C#5 E5 - - . | D5 - F#5 B5 - A5 F#5 - | G5 - F#5 E5 D5 - - . | D5 - F#5 A5 - F#5 A5 - | C#6 - B5 A5 E5 - - . | B5 - A5 G5 F#5 E5 D5 - | E5 - - - A4 B4 C#5 - |
      B5 - - F#5 B5 - D6 - | B5 - A5 G5 - - . . | A5 - - F#5 A5 - D6 - | C#6 - A5 E5 - - . . | G5 A5 B5 - A5 - G5 - | E5 F#5 G5 - A5 - C#6 - | D6 - - - A5 - F#5 - | D5 - - - . . . .` },
  day: { name: 'Morning market', bpm: 100, drums: 'soft', lead: 'square', scale: 'C D E F G A B',
    chords: 'C G Am F C G F C Am F C G Am F G C',
    notes: `E5 - G5 - A5 G5 E5 D5 | D5 - B4 D5 G5 - - . | C5 - E5 - A5 - G5 E5 | F5 - E5 D5 C5 - - . | E5 - G5 - A5 G5 E5 G5 | B5 - A5 G5 D5 - - . | A5 - G5 F5 E5 D5 C5 D5 | C5 - - - . . . . |
      A5 - C6 - B5 A5 G5 E5 | F5 - A5 - C5 - - . | E5 - G5 E5 C5 - E5 - | D5 - - - B4 C5 D5 - | E5 - A5 - C6 - A5 - | A5 G5 F5 - - . C5 D5 | B4 - D5 - G5 - F5 D5 | C5 - - - . . . .` },
  night: { name: 'Fireflies', bpm: 76, drums: 'none', lead: 'triangle', scale: 'A B C D E F G',
    chords: 'Am F C G Am F G Am F C Dm Am F C G Am',
    notes: `A4 - C5 - E5 - - - | F5 - E5 - C5 - - - | G5 - - E5 - - C5 - | D5 - - - - - . . | E5 - A5 - G5 - E5 - | F5 - - C5 - - A4 - | B4 - D5 - G5 - D5 - | A4 - - - - - . . |
      C5 - F5 - A5 - - - | G5 - E5 - C5 - - - | D5 - F5 - A5 - F5 - | E5 - - - - - . . | A5 - - F5 - - C5 - | E5 - - G5 - - E5 - | D5 - B4 - G4 - B4 - | A4 - - - - - . .` },
  work: { name: 'Second cup of kopi', bpm: 84, drums: 'lofi', lead: 'triangle', scale: 'F G A Bb C D E',
    chords: 'F Dm Bb C F Dm Gm C Bb C Am Dm Gm C F F',
    notes: `A4 - C5 - . . A4 - | F4 - A4 - D5 - - . | D5 - C5 - Bb4 - - . | G4 - - - . . C5 - | A4 - C5 - F5 - C5 - | D5 - - A4 - - F4 - | Bb4 - D5 - G5 - - . | E5 - - C5 - - . . |
      D5 - F5 - . . D5 - | E5 - G5 - . . E5 - | C5 - E5 - A5 - - . | F5 - - D5 - - A4 - | Bb4 - - D5 - - G4 - | C5 - Bb4 - G4 - - . | A4 - C5 - F4 - - - | F4 - - - . . . .` },
  arcade: { name: 'Insert coin', bpm: 148, drums: 'fast', lead: 'square', scale: 'E F# G A B C D',
    chords: 'Em Em C D Em G Am B Em Em C D C D Em Em',
    notes: `E5 E5 . B4 E5 G5 - F#5 | E5 - B4 - G4 - B4 - | C5 C5 . E5 G5 - E5 - | D5 - F#5 A5 - F#5 D5 - | E5 E5 . B4 E5 G5 - A5 | B5 - G5 - D5 - G5 - | A5 - C6 - A5 G5 E5 C5 | B4 - F#5 - B5 - - . |
      B5 - G5 E5 B5 - G5 E5 | B5 A5 G5 F#5 E5 - - . | C6 - G5 E5 C6 - G5 E5 | A5 - F#5 D5 A5 - - . | G5 E5 C5 E5 G5 - C6 - | A5 F#5 D5 F#5 A5 - D6 - | E6 - B5 - G5 - E5 - | E5 - - - . . . .`, extra: 'D#' },
  rain: { name: 'Rain on the zinc roof', bpm: 72, drums: 'none', lead: 'sine', scale: 'D E F G A Bb C',
    chords: 'Dm Bb F C Dm Gm Bb C Dm F Gm Dm Bb C Dm Dm',
    notes: `D5 - - A4 - - F4 - | D5 - - F5 - - - . | C5 - A4 - F4 - A4 - | G4 - - - - - . . | F5 - - D5 - - A4 - | Bb4 - D5 - G5 - - - | F5 - D5 - Bb4 - - - | C5 - - - - - . . |
      A5 - - F5 - - D5 - | C5 - F5 - A5 - - - | G5 - - D5 - - Bb4 - | A4 - - - - - . . | D5 - F5 - Bb5 - F5 - | E5 - G5 - E5 - C5 - | D5 - - A4 - - F4 - | D4 - - - - - . .` },
  festival: { name: 'Lanterns up', bpm: 126, drums: 'kompang', lead: 'square', scale: 'G A B C D E F#',
    chords: 'G Em C D G Em Am D C D Bm Em Am D G G',
    notes: `D5 - B4 D5 G5 - - . | B5 - G5 E5 - - G5 - | E5 - G5 - C6 B5 A5 - | A5 - F#5 D5 - - . . | D5 - G5 B5 - A5 G5 - | E5 - G5 - B4 - E5 - | C5 E5 A5 - G5 - E5 - | D5 - - - F#5 - A5 - |
      G5 - E5 C5 - - E5 G5 | A5 - F#5 D5 - - F#5 A5 | B5 - F#5 - D5 - F#5 - | G5 - E5 - B4 - - . | C6 - A5 - E5 - A5 - | A5 - D5 - F#5 - A5 - | G5 - B5 - D6 - B5 - | G5 - - - . . . .` },
};
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const pitch = n => STEP[n[0]] + (n.includes('#') ? 1 : n.slice(1).startsWith('b') ? -1 : 0);
export const midi = n => pitch(n) + 12 * (+n.at(-1) + 1);
export const hz = m => 440 * 2 ** ((m - 69) / 12);
export const triad = ch => { const r = pitch(ch); return [r, r + (ch.endsWith('m') ? 3 : 4), r + 7]; };
export function parse(song) {
  const chords = song.chords.split(' '), steps = song.notes.split('|').flatMap(b => b.trim().split(/\s+/)), notes = [];
  steps.forEach((t, i) => { if (t !== '-' && t !== '.') { let long = 1; while (steps[i + long] === '-') long++; notes.push({ at: i, long, m: midi(t) }); } });
  return { chords, steps, notes };
}
