// Original calm tunes, written for this game. One token is an eighth note: a note, - to hold it, . for silence.
// Every bar has 8 tokens and one chord. The player adds a slow pad, a soft bass and quiet echoes from the chords.
// `beat`: none, or a very soft brush. `lead`: bell (glassy), flute (breathy) or pluck (short).
export const songs = {
  title: { name: 'Slow boat home', bpm: 60, beat: 'none', lead: 'bell', scale: 'D E F# G A B C#',
    chords: 'D A Bm G D G Em A Bm G D A G D G D',
    notes: `F#5 - - - A5 - - - | E5 - - - C#5 - - . | D5 - - - F#5 - - - | B4 - - - - - . . | A4 - - D5 - - F#5 - | G5 - - - D5 - - . | E5 - - - B4 - - - | C#5 - - - - - . . |
      D5 - - F#5 - - B5 - | B5 - - - G5 - - - | A5 - - F#5 - - D5 - | E5 - - - - - . . | G5 - - - B4 - D5 - | F#5 - - - A4 - - - | B4 - - D5 - - G5 - | F#5 - - - - - - .` },
  day: { name: 'Hammock weather', bpm: 66, beat: 'none', lead: 'pluck', scale: 'C D E F G A B',
    chords: 'C Am F G C Em F G Am Em F C F G C C',
    notes: `E5 - - G5 - - - . | C5 - - E5 - - - . | A4 - - C5 - - - . | D5 - - - B4 - - . | . . E5 - G5 - E5 - | G4 - - B4 - - - . | C5 - A4 - F4 - - - | G4 - - - - - . . |
      C5 - - - E5 - A5 - | G5 - - - E5 - - . | F5 - - - C5 - A4 - | E5 - - - - - . . | A4 - C5 - F5 - - - | D5 - - B4 - - - . | C5 - - - G4 - - - | C5 - - - - - . .` },
  night: { name: 'Fireflies over the padi', bpm: 54, beat: 'none', lead: 'bell', scale: 'A B C D E F G',
    chords: 'Am F C G Am F Dm Em F C Dm Am F G Am Am',
    notes: `E5 - - - - - C5 - | A4 - - - - - . . | G4 - - - C5 - - - | D5 - - - - - . . | C5 - - - E5 - - - | F5 - - - C5 - - . | D5 - - - A4 - - - | B4 - - - - - . . |
      A4 - - - C5 - - - | E5 - - - G4 - - . | F5 - - - D5 - - - | C5 - - - - - . . | A4 - - - F4 - - - | G4 - - - B4 - - - | A4 - - - - - - - | . . . . . . . .` },
  work: { name: 'Rain check, kopi first', bpm: 68, beat: 'brush', lead: 'pluck', scale: 'F G A Bb C D E',
    chords: 'F Dm Bb C F Dm Gm C Bb Am Gm C F Dm Bb F',
    notes: `A4 - . . C5 - . . | F4 - - - A4 - - . | D5 - . . Bb4 - . . | G4 - - - - . . . | C5 - . . A4 - . . | D5 - - - A4 - - . | Bb4 - . . G4 - . . | E4 - - - - . . . |
      F4 - . . Bb4 - . . | C5 - - - E4 - - . | D5 - . . Bb4 - . . | G4 - - - C5 - . . | A4 - . . F4 - . . | F4 - - - D5 - - . | Bb4 - . . F4 - . . | A4 - - - - - . .` },
  arcade: { name: 'Easy level', bpm: 80, beat: 'brush', lead: 'pluck', scale: 'E F# G A B C D',
    chords: 'Em C G D Em C Am B Em C G D C D Em Em',
    notes: `E5 - B4 - G4 - B4 - | E5 - - - C5 - . . | D5 - B4 - G4 - B4 - | A4 - - - F#4 - . . | G4 - B4 - E5 - G5 - | G5 - - - E5 - . . | C5 - A4 - E4 - A4 - | B4 - - - - - . . |
      B4 - E5 - G5 - E5 - | C5 - - - G4 - . . | B4 - D5 - G5 - D5 - | F#5 - - - D5 - . . | E5 - C5 - G4 - C5 - | D5 - A4 - F#4 - A4 - | E4 - G4 - B4 - G4 - | E5 - - - - - . .`, extra: 'D#' },
  rain: { name: 'Rain on the zinc roof', bpm: 52, beat: 'none', lead: 'flute', scale: 'D E F G A Bb C',
    chords: 'Dm Bb F C Dm Gm Bb C Dm F Gm Dm Bb C Dm Dm',
    notes: `D5 - - - A4 - - - | F4 - - - - - . . | C5 - - - A4 - - - | G4 - - - - - . . | F5 - - - D5 - - - | Bb4 - - - G4 - - . | D5 - - - F4 - - - | E4 - - - - - . . |
      A4 - - - D5 - - - | C5 - - - F5 - - . | D5 - - - Bb4 - - - | A4 - - - - - . . | F4 - - - Bb4 - - - | G4 - - - C5 - - - | D5 - - - - - - - | . . . . . . . .` },
  festival: { name: 'Lanterns on the water', bpm: 70, beat: 'brush', lead: 'bell', scale: 'G A B C D E F#',
    chords: 'G Em C D G Bm C D Em C G D C D G G',
    notes: `D5 - B4 - G4 - B4 - | E5 - - - B4 - - . | G4 - C5 - E5 - C5 - | D5 - - - A4 - - . | B4 - D5 - G5 - D5 - | F#5 - - - D5 - - . | E5 - C5 - G4 - C5 - | A4 - - - - - . . |
      G5 - E5 - B4 - E5 - | E5 - - - C5 - - . | D5 - B4 - G4 - B4 - | A4 - - - F#5 - - . | G5 - E5 - C5 - E5 - | F#5 - D5 - A4 - D5 - | G5 - - - D5 - - - | G4 - - - - - . .` },
  garden: { name: 'Watering can', bpm: 64, beat: 'none', lead: 'flute', scale: 'G A B C D E F#',
    chords: 'G C G D Em C Am D G Bm C G Am D G G',
    notes: `B4 - - - D5 - - - | E5 - - - C5 - - . | D5 - - B4 - - G4 - | A4 - - - - - . . | G4 - - - B4 - - - | C5 - - - E5 - - . | C5 - - A4 - - E4 - | F#4 - - - - - . . |
      D5 - - - G5 - - - | F#5 - - - D5 - - . | E5 - - C5 - - G4 - | B4 - - - - - . . | A4 - - - C5 - - - | D5 - - - A4 - - . | G4 - - - - - - - | . . . . . . . .` },
  lake: { name: 'Pak Din says wait', bpm: 50, beat: 'none', lead: 'bell', scale: 'E F# G# A B C# D#',
    chords: 'E A E B C#m A E B A E F#m B A B E E',
    notes: `B4 - - - - - E5 - | C#5 - - - - - . . | G#4 - - - - - B4 - | F#4 - - - - - . . | E5 - - - G#5 - - - | E5 - - - C#5 - - . | B4 - - - G#4 - - - | B4 - - - - - . . |
      A4 - - - C#5 - - - | B4 - - - E5 - - . | C#5 - - - A4 - - - | F#5 - - - - - . . | E5 - - - C#5 - - - | D#5 - - - B4 - - - | E5 - - - - - - - | . . . . . . . .` },
  battle: { name: 'Deep breath, then think', bpm: 76, beat: 'brush', lead: 'pluck', scale: 'D E F G A Bb C',
    chords: 'Dm Dm Bb C Dm F Gm A Dm Bb F C Gm A Dm Dm',
    notes: `D4 - . . A4 - . . | F4 - . . D5 - . . | Bb4 - . . F4 - . . | G4 - - - E4 - . . | A4 - . . D5 - . . | C5 - . . A4 - . . | Bb4 - . . G4 - . . | A4 - - - - - . . |
      D5 - . . F5 - . . | D5 - . . Bb4 - . . | C5 - . . F5 - . . | E5 - - - C5 - . . | Bb4 - . . D5 - . . | C#5 - . . A4 - . . | D5 - - - A4 - - - | D4 - - - - - . .`, extra: 'C#' },
};
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const pitch = n => STEP[n[0]] + (n.includes('#') ? 1 : n.slice(1).startsWith('b') ? -1 : 0);
export const midi = n => pitch(n) + 12 * (+n.at(-1) + 1);
export const hz = m => 440 * 2 ** ((m - 69) / 12);
export const triad = ch => { const r = pitch(ch); return [r, r + (ch.endsWith('m') ? 3 : 4), r + 7]; };
export const seventh = (ch, scale) => { const r = pitch(ch), has = new Set(scale.split(' ').map(n => (pitch(n) + 12) % 12)); return has.has((r + 11) % 12) ? r + 11 : r + 10; }; // the one that belongs to the song
export function parse(song) {
  const chords = song.chords.split(' '), steps = song.notes.split('|').flatMap(b => b.trim().split(/\s+/)), notes = [];
  steps.forEach((t, i) => { if (t !== '-' && t !== '.') { let long = 1; while (steps[i + long] === '-') long++; notes.push({ at: i, long, m: midi(t) }); } });
  return { chords, steps, notes };
}
