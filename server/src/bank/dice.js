// Random choices that can be repeated: the same seed always gives the same question.
export function dice(seed) {
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
  const r = {
    int: (from, to) => from + Math.floor(next() * (to - from + 1)),
    pick: list => list[Math.floor(next() * list.length)],
    mix: list => { const x = [...list]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; },
    some: (list, n) => r.mix(list).slice(0, n),
    ints: (n, from, to) => Array.from({ length: n }, () => r.int(from, to)),
    apart: (n, from, to) => r.some(Array.from({ length: to - from + 1 }, (_, i) => from + i), n), // no number twice
    until: (make, good) => { for (let i = 0; i < 500; i++) { const x = make(); if (good(x)) return x; } throw new Error('No good question found'); },
  };
  return r;
}
export const names = ['Aisyah', 'Hafiz', 'Mei Ling', 'Wei Jie', 'Kavitha', 'Raj', 'Farah', 'Jonah', 'Siti', 'Arun', 'Nadia', 'Daniel'];
export const towns = ['Ipoh', 'Taiping', 'Kampar', 'Gopeng', 'Muar', 'Kluang'];
export const food = ['Laksa', 'Roti Canai', 'Nasi Lemak', 'Mee Goreng', 'Teh Tarik', 'Milo Ais', 'Cendol', 'Satay'];
