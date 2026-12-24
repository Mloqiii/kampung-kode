// A fight in the Bug tower: good answers hit the monster, wrong ones cost a heart. There is no hurry, but quick answers hit twice as hard.
import { monster } from '../draw/monsters.js';
import { P, person, rect } from '../draw/sprites.js';
import { monsters } from '../game/content.js';
import { skills } from '../jobs/index.js';
import { esc } from './bits.js';
import { mixed, stage } from './games.js';
import questions from './questions.js';

const QUICK = 8; // seconds for a double hit
export function pick(hard, known) { // mostly questions of this difficulty, and from languages the player has met
  const near = questions.filter(q => q[1] <= hard && q[1] >= hard - 1), mine = near.filter(q => q[0] === 'mix' || known.includes(q[0]));
  return mixed(mine.length >= 14 ? mine : near).sort((a, b) => (b[1] === hard) - (a[1] === hard) || 0);
}
export function fight(box, { sound, end, look, floor, hearts, ducks, known }) {
  const m = monsters[floor - 1], full = hearts; let queue = mixed(pick(m.hard, known).slice(0, 30)), hp = m.hp, lives = hearts, duck = ducks, tea = 1, q, left = QUICK, asking = false, over = null, hit = 0, ouch = 0, pop = null, wrong = 0;
  box.innerHTML = `<div class="arena"><div class="vs"><span id="you" class="hp"></span><b>Floor ${floor}</b><span id="foe" class="hp"></span></div></div><div class="ask-box"><p id="talk" role="status">${esc(m.name)}: “${esc(m.says)}”</p><progress id="quick" value="1" max="1" aria-label="Time left for a double hit"></progress><div class="answers"></div><div class="row tools"><button data-duck></button><button data-tea></button></div></div>`;
  const $ = s => box.querySelector(s), talk = $('#talk'), list = $('.answers');
  const bars = () => { $('#you').innerHTML = `<i>You</i> <span role="img" aria-label="${lives} of ${full} hearts">${'♥'.repeat(lives)}${'♡'.repeat(full - lives)}</span>`; $('#foe').innerHTML = `<i>${esc(m.name)}</i> <progress value="${hp}" max="${m.hp}" aria-label="${hp} of ${m.hp} health"></progress>`; $('[data-duck]').textContent = `Ask the rubber duck (${duck})`; $('[data-duck]').disabled = !duck || !asking; $('[data-tea]').textContent = `Drink tea: +1 heart (${tea})`; $('[data-tea]').disabled = !tea || !asking || lives === full; };
  const next = () => {
    if (!queue.length) queue = pick(m.hard, known); q = queue.shift(); left = QUICK; asking = true;
    talk.innerHTML = `<small>${skills[q[0]] ?? 'General'}</small> ${esc(q[2])}`; list.innerHTML = mixed([q[3], ...q[4]]).map((a, i) => `<button data-answer="${esc(a)}"><kbd>${i + 1}</kbd> <span>${esc(a)}</span></button>`).join(''); bars(); if (matchMedia('(pointer:fine)').matches) list.querySelector('button').focus({ preventScroll: true });
  };
  const answer = b => {
    if (!asking) return; asking = false; const good = b.dataset.answer === q[3], twice = good && left > 0;
    for (const x of list.children) { x.disabled = true; if (x.dataset.answer === q[3]) x.classList.add('ok'); } if (!good) b.classList.add('no');
    if (good) { const k = Math.min(hp, twice ? 2 : 1); hp -= k; hit = 0.45; pop = { t: 0, x: 146, s: `-${k}`, col: P.yellow }; sound('slash'); } else { lives--; wrong++; ouch = 0.45; pop = { t: 0, x: 44, s: '-1', col: P.red }; sound('hurt'); }
    talk.innerHTML = `<b>${good ? twice ? 'Quick! A double hit!' : 'A good hit!' : 'Ouch! That was not it.'}</b> ${esc(q[5])}`; bars();
    if (!hp || !lives) { over = 1.4; if (!hp) sound('win'); return; }
    const go = document.createElement('button'); go.className = 'big next'; go.dataset.next = ''; go.textContent = 'Next question'; $('.tools').prepend(go); go.focus({ preventScroll: true });
  };
  const tap = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.answer !== undefined) answer(b); else if ('next' in b.dataset) { b.remove(); next(); }
    else if ('duck' in b.dataset && asking && duck) { duck--; sound('duck'); mixed([...list.children].filter(x => x.dataset.answer !== q[3])).slice(0, 2).forEach(x => { x.disabled = true; }); bars(); (list.querySelector('button:enabled')).focus({ preventScroll: true }); }
    else if ('tea' in b.dataset && asking && tea && lives < full) { tea--; lives++; sound('eat'); bars(); }
  };
  box.addEventListener('click', tap); bars();
  const g = stage($('.arena'), 190, 92, `You are fighting ${m.name}`, (c, dt, t) => {
    hit -= dt; ouch -= dt; if (over !== null && (over -= dt) <= 0) { over = null; return end({ won: !hp, unhurt: !wrong }); }
    if (asking) { left -= dt; $('#quick').value = Math.max(0, left / QUICK); }
    const boss = m.boss; rect(c, 0, 0, 190, 92, boss ? '#3b1d3e' : '#2b2b5e'); for (let y = 0; y < 70; y += 9) for (let x = y / 9 % 2 * 9; x < 190; x += 18) rect(c, x, y, 16, 7, boss ? '#4d2850' : '#35356e'); rect(c, 0, 70, 190, 22, '#5b5170'); for (let x = 0; x < 190; x += 19) rect(c, x, 70, 1, 22, '#494160'); rect(c, 0, 70, 190, 2, '#7a7094');
    for (const x of [14, 95, 176]) { rect(c, x - 1, 26, 3, 9, P.woodD); const f = Math.floor(t * 8 + x) % 3; rect(c, x - 2, 20 - f, 5, 6 + f, P.orange); rect(c, x - 1, 22 - f, 3, 4, P.yellow); }
    const back = ouch > 0 ? -4 : hit > 0.25 ? 8 : 0; c.save(); c.scale(2, 2); if (!(ouch > 0 && Math.floor(t * 16) % 2)) person(c, look, 21 + back / 2, 42, { frame: hit > 0.25 ? 1 : 0 }); c.restore(); rect(c, 50 + back, 62, 14, 9, P.ink); rect(c, 51 + back, 63, 12, 6, P.leaf); rect(c, 47 + back, 70, 18, 2, P.greyL); // your laptop is your sword
    const fall = !hp ? (1.4 - (over ?? 0)) * 60 : 0; if (!(hit > 0 && Math.floor(t * 16) % 2)) { c.save(); c.beginPath(); c.rect(0, 0, 190, 84); c.clip(); monster[m.id](c, 146 + (hit > 0 ? 4 : ouch > 0.2 ? -10 : 0), 82 + fall, t); c.restore(); }
    if (hit > 0.2) for (let i = 0; i < 6; i++) rect(c, 82 + i * 9 + (0.45 - hit) * 60, 58 - i % 3 * 4, 6, 2, [P.leaf, P.yellow, P.white][i % 3]);
    if (pop && (pop.t += dt) < 0.9) { c.font = '16px "Jersey 15"'; c.fillStyle = pop.col; c.fillText(pop.s, pop.x, 26 - pop.t * 14); }
  }, (k, on) => { if (!on || !/^[1-4]$/.test(k)) return false; const b = list.children[+k - 1]; if (b && !b.disabled) answer(b); return true; });
  const wait = setTimeout(next, 1900);
  return () => { clearTimeout(wait); g.stop(); box.removeEventListener('click', tap); };
}
