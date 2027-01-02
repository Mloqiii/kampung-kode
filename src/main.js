import '@fontsource/jersey-15';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './style.css';
import { act, canEmote, digSpot, energyCost, eventOf, isDaily, isOpen, lookOf, newGame, RuleError } from './game/rules.js';
import { clientLook, clientPet, crops, EMOTE, emotes, events, friends, monsters, things, vehicles } from './game/content.js';
import { clean, KEY, load, save } from './game/save.js';
import { arrive } from './game/arrive.js';
import { jobById, jobs } from './jobs/index.js';
import { mystery } from './jobs/mystery.js';
import { data } from './jobs/data.js';
import { homeDraw, places, phaseOf, preview, World } from './draw/world.js';
import { Arrange } from './ui/arrange.js';
import { numberLines } from './ui/lines.js';
import { drawLiving, drawRoom, ROOM } from './draw/room.js';
import { food, hairNames, person, shirts, skins, thing, thingSize, vehicle } from './draw/sprites.js';
import { emote } from './draw/emotes.js';
import { icon } from './draw/icons.js';
import { monster } from './draw/monsters.js';
import { growing, item, shopArt } from './draw/items.js';
import { pet, petNames } from './draw/pets.js';
import { full, svg } from './draw/logo.js';
import { confetti, esc, fullEnergy, head, hud, panels, pic, rm, tracker } from './ui/bits.js';
import { Work } from './ui/work.js';
import { meal } from './ui/meal.js';
import { Play } from './ui/play.js';
import { Duel } from './ui/duel.js';
import { Crew } from './ui/crew.js';
import { Together } from './ui/together.js';
import { SPEED, walkable } from './game/together.js';
import { isApp, isFull, onFull, toggleFull } from './ui/full.js';
import { storyOf } from './jobs/stories.js';
import { noPaste } from './ui/nopaste.js';
import { Sound } from './sound/sound.js';
import { songs } from './sound/songs.js';

const $ = q => document.querySelector(q), panel = $('#panel'), street = $('#street'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = (() => { try { localStorage.getItem('x'); return localStorage; } catch { return { getItem: () => null, setItem() { throw new Error('blocked'); } }; } })();
arrive(store);
const world = new World(street), keys = new Set();
let state = load(store), stale = false, playing = false, page = null, tab = 'all', goal = null;
const volume = { music: 4, fx: 6, song: '', calm: true };
try { const v = JSON.parse(store.getItem(KEY + '-volume') ?? 'null'); for (const k of ['music', 'fx']) if (v ? v[k] >= 0 && v[k] <= 10 : store.getItem(KEY + '-sound') === 'off') volume[k] = v ? +v[k] : 0; if (v && Object.hasOwn(songs, v.song)) volume.song = v.song; if (v && !v.calm) volume.music = Math.min(4, volume.music); } catch { /* use the normal volume */ }
const sound = new Sound(volume), beep = name => sound.play(name);
const demo = { ...newGame({ seed: 3 }), home: 'kampung', vehicles: ['walk', 'hatchback', 'scooter'], things: ['cat', 'rabbit', 'trees', 'lights', 'mural', 'fountain', 'balloon'], garden: Object.keys(crops).slice(0, 4).map(id => ({ id, grown: 9 })), dayJobs: 4 };
const localDate = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };

/* ---------- music that fits the moment ---------- */
for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, () => sound.start(), { capture: true }); // browsers allow sound only after this
function currentSong() {
  if (!playing) return 'title';
  if (play.mood) return play.mood;
  if ($('#duel').open) return duel.fighting ? 'battle' : 'festival';
  if ($('#crew').open) return crew.fighting ? 'battle' : crew.run && !crew.run.over ? 'arcade' : crew.v?.phase === 'build' ? 'work' : 'festival';
  if (page === 'lake' || page === 'garden') return page;
  if (page === 'tower') return 'night';
  if ($('#play').open || page === 'arcade') return 'arcade';
  if (volume.song && state.things.includes('radio')) return volume.song;
  if ($('#work').open) return 'work';
  const ev = eventOf(state); return ev === 'festival' ? 'festival' : ev === 'rain' ? 'rain' : phaseOf(state) === 'night' ? 'night' : 'day';
}

/* ---------- changing the game ---------- */
const front = () => [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body; // an open dialog covers everything outside it
function toast(html, kind = '') {
  const t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = html;
  const top = front();
  (top === document.body ? $('#toasts') : (top.querySelector(':scope > .toasts') ?? top.appendChild(Object.assign(document.createElement('div'), { className: 'toasts', role: 'status' })))).append(t);
  setTimeout(() => t.remove(), 4500);
}
function put(s) { state = s; stale = !save(store, s); render(); }
function float(n) { // money that flies up from the counter
  const at = $('#hud [data-money]')?.getBoundingClientRect(); if (!n || !at || calm.matches) return;
  const f = document.createElement('div'); f.className = 'float ' + (n > 0 ? 'up' : 'down'); f.textContent = (n > 0 ? '+' : '−') + rm(Math.abs(n)); f.style.left = at.left + 'px'; f.style.top = at.bottom + 'px'; document.body.append(f); setTimeout(() => f.remove(), 1300);
}
function levelUp(n) {
  const top = front(), d = document.createElement('div'); d.className = 'level-up'; d.setAttribute('role', 'status'); d.innerHTML = `<b>Level ${n}!</b><span>You got a talent point and a full rest.</span>`; top.append(d); confetti(d); setTimeout(() => d.remove(), 2800);
}
function dispatch(action) {
  let r; const had = state.money, energy = state.energy;
  try { r = act(state, action); } catch (e) { if (!(e instanceof RuleError)) throw e; beep('no'); toast(esc(e.message), 'bad'); return null; }
  put(r.state); float(state.money - had);
  const badges = r.news.filter(n => n.type === 'badge'), many = badges.length > 2;
  if (many) { beep('badge'); toast(`<b>${badges.length} achievements at once!</b> ${badges.slice(0, 6).map(b => b.name).join(', ')}${badges.length > 6 ? ' and more' : ''}. +${rm(badges.reduce((a, b) => a + b.gift, 0))}`, 'badge'); }
  for (const n of r.news) {
    if (n.type === 'badge' && !many) { if (!r.news.some(x => x.type === 'paid')) beep('badge'); toast(`<b>Achievement: ${n.name}</b> ${n.text}. +${rm(n.gift)}`, 'badge'); }
    if (n.type === 'bought') { beep('buy'); toast(`<b>${n.name}</b> is yours now.`, 'good'); }
    if (n.type === 'ate') {
      toast(`Sedap! You had <b>${n.name}</b>.${state.energy > energy ? ` +${state.energy - energy} energy.` : ''}`, 'good');
      if (calm.matches) beep('eat'); else meal(front(), { id: action.id, name: n.name, look: lookOf(state), from: energy, to: state.energy, max: fullEnergy(state), sound: beep });
    }
    if (n.type === 'watered') { beep('splash'); toast(n.name ? `<b>${esc(n.from)}</b> watered your garden. ${n.name} grew one step!` : `<b>${esc(n.from)}</b> came to water your garden.`, 'badge'); }
    if (n.type === 'sticker') { beep('badge'); toast(`<b>${esc(n.from)}</b> left a sticker in your guest book!`, 'badge'); }
    if (n.type === 'sip') toast(`Sedap! +${state.energy - energy} energy.`, 'good');
    if (n.type === 'tale' && n.end) beep('promoted');
    if (n.type === 'quest') { beep('quest'); toast(`<b>Town board: ${n.text}.</b> +${rm(n.gift)} and 1 ticket`, 'badge'); }
    if (n.type === 'heart') { beep('heart'); toast(`<b>${'♥'.repeat(n.hearts)} You and ${friends[n.id].name} are closer.</b> +${rm(n.gift)}${n.hat ? ` and a present: ${n.hat}!` : ''}`, 'badge'); }
    if (n.type === 'gave') { beep('heart'); toast(n.loved ? `<b>${friends[n.id].name} loves it!</b>` : `${friends[n.id].name} says thank you.`, 'good'); }
    if (n.type === 'harvest') { beep('harvest'); toast(`You picked: <b>${n.name}</b>.${n.first ? ' New for your collection!' : ''}`, 'good'); }
    if (n.type === 'cooked') { beep('cook'); toast(`You cooked: <b>${n.name}</b>.${n.first ? ' A new recipe in your book!' : ''}`, 'good'); }
    if (n.type === 'invested') { beep('buy'); toast(n.size > 1 ? `<b>${n.name}</b> is bigger now.` : `<b>${n.name}</b> is open for business!`, 'good'); }
    if (n.type === 'duelPrize') beep('badge');
    if (n.type === 'solved') { beep('promoted'); toast(`<b>Case closed!</b> +${rm(n.money)} and a detective hat.`, 'badge'); confetti(front()); panel.scrollTop = 0; }
    if (n.type === 'dug') { beep('dig'); toast(`You dug up: <b>${n.name}</b>.${n.first ? ' New for your collection!' : ''} It is in your bag.`, 'good'); }
    if (n.type === 'level' && action.type !== 'finishJob') { beep('level'); levelUp(n.level); }
    if (n.type === 'sold') { beep('coin'); toast(`Sold ${n.count} × ${n.name} for <b>${rm(n.pay)}</b>.`, 'good'); }
    if (n.type === 'morning') { beep('sleep'); toast(`<b>Day ${n.day}: ${events[n.event].name}.</b> ${events[n.event].text}`, 'good'); }
  }
  if (action.type === 'chat') beep('chat'); if (action.type === 'plant') beep('plant'); if (action.type === 'learn') beep('badge'); if (action.type === 'use') beep('door');
  return r.news;
}
const openJobs = () => jobs.filter(j => isOpen(state, j) && !state.done[j.id]);
function back() { if (!page) street.focus(); else if (!panel.open) show(page); } // after a job or a game: the list behind it, or the street
const work = new Work($('#work'), {
  get state() { return state; }, do: dispatch, sound: beep, work: startJob, paint,
  nextJob: j => j.who ? storyOf(j.who).find(x => isOpen(state, x) && !state.done[x.id]) : j.chapter ? mystery[j.chapter] : j.town ? data.find(x => isOpen(state, x) && !state.done[x.id]) : openJobs().sort((a, b) => isDaily(state, b.id) - isDaily(state, a.id) || (a.skill === j.skill) - (b.skill === j.skill) || a.tier - b.tier).find(x => x.skill !== j.skill) ?? openJobs()[0],
  closed: back,
});
const play = new Play($('#play'), { get state() { return state; }, do: dispatch, sound: beep, paint, closed: back });
const duel = new Duel($('#duel'), { get state() { return state; }, store, do: dispatch, sound: beep, paint, closed: () => street.focus(), made: (code, on) => together.invite(code, on) });
const together = new Together($('#visit'), $('#friends'), $('#names'), { get state() { return state; }, world, store, sound: beep, toast, closed: () => street.focus(), playing: () => playing, do: dispatch, paint, lepak, me: () => duel.me, signUp: then => duel.open(then), duel: (code, kind) => { if (kind === 'team' || kind === 'raid') { show(kind); crew.enter(code, kind); } else { show('duel'); duel.enter(code); } } });
const crew = new Crew($('#crew'), { get state() { return state; }, sound: beep, paint, closed: () => street.focus(), made: (code, on, kind) => together.invite(code, on, kind), me: () => duel.me, signUp: then => duel.open(then), collect: me => duel.collect(me) });
const arrange = new Arrange(panel, { get state() { return state; }, do: dispatch });
function lepak() { if (panel.open) panel.close(); world.x = places.find(p => p.id === 'food').x; goal = null; together.table(); }
let warned = 0;
noPaste(document, () => { if (Date.now() - warned < 3000) return; warned = Date.now(); beep('no'); toast('<b>Type it yourself.</b> Text from outside the game cannot be pasted here.', 'bad'); });
function startJob(id) {
  const job = jobById[id];
  if (state.energy < energyCost(state, job)) {
    if ($('#work').open) $('#work').close();
    page = null; panel.innerHTML = head('Too tired for this one', `It needs ${energyCost(state, job)} energy and you have ${state.energy}.`) + `<div class="body"><p>Eating helps right away. Sleeping is always free and starts a new day.</p><div class="row"><button class="big" data-act='{"type":"sleep"}' data-then="jobs">Sleep until morning</button><button data-open="food">Go and eat</button></div></div>`;
    if (!panel.open) panel.showModal();
    return;
  }
  work.open(id);
}

const emoteArt = (k, id, t) => emote(k, id, lookOf(state), 22, 44, t);
function perform(id) {
  if (!canEmote(state, id)) return; if (panel.open) panel.close();
  goal = null; world.emote = { id, at: performance.now() / 1000 }; beep(emotes[id].sound); together.tell(true); together.emote(id);
}

/* ---------- drawing the screens ---------- */
function show(id) {
  if (page !== id && playing) beep('door');
  if (id === 'duel') { panel.close(); $('#work').innerHTML = ''; world.x = places.find(p => p.id === id).x; goal = null; return duel.open(); } // both desks use the same names for their boxes
  if (['team', 'raid', 'cup'].includes(id)) { panel.close(); $('#work').innerHTML = $('#duel').innerHTML = ''; world.x = places.find(p => p.id === id).x; goal = null; return crew.open(id); }
  page = id;
  const place = places.find(p => p.id === id.split(':')[0]);
  if (place && Math.abs(world.x - place.x) > place.half) { world.x = place.x; goal = null; }
  render();
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0; typeOut(panel.querySelector('[data-say]'));
}
let typing;
function typeOut(el) { // letters appear one by one, as in old games
  clearInterval(typing); const node = el?.lastChild; if (!node || calm.matches) return; const all = node.textContent; let n = 0; el.setAttribute('aria-label', all); node.textContent = '';
  typing = setInterval(() => { n += 2; node.textContent = all.slice(0, n); if (n % 6 === 0) beep('type'); if (n >= all.length || !el.isConnected) clearInterval(typing); }, 40);
}
function paint(root) {
  for (const c of root.querySelectorAll('canvas[data-art]')) {
    const { art, id } = c.dataset;
    if (art === 'food') preview(c, 24, 20, k => food[id](k));
    if (art === 'thing' && petNames.includes(id)) preview(c, 22, 22, k => pet(k, id, 11, id === 'bird' ? 40 : 17));
    else if (art === 'thing') { const [w, h] = thingSize[id]; preview(c, 44, 44, k => thing[id](k, Math.round((44 - w) / 2), id === 'wau' ? 26 : Math.round(22 + h / 2))); }
    if (art === 'vehicle') preview(c, 56, 34, k => id === 'walk' ? person(k, lookOf(state), 28, 30) : vehicle(k, id, 28, 30));
    if (art === 'icon') preview(c, 12, 12, k => icon(k, id));
    if (art === 'monster') preview(c, 100, 72, k => monster[id](k, 50, 68, 0.6));
    if (art === 'shop') preview(c, 24, 20, k => shopArt[id](k));
    if (art === 'hero') preview(c, 24, 32, k => person(k, lookOf(state), 12, 29));
    if (art === 'client') { const animal = clientPet(id); preview(c, 20, 22, k => animal ? pet(k, animal, 10, 20) : person(k, clientLook(id), 10, 25)); }
    if (art === 'home') preview(c, 122, 92, k => homeDraw[id](k, 11, 90, false));
    if (art === 'face') preview(c, 12, 12, k => person(k, lookOf(state ?? demo), 6, 20));
    if (art === 'item') preview(c, 24, 20, k => item[id](k));
    if (art === 'bed') preview(c, 24, 20, k => { k.fillStyle = '#4a2f1a'; k.fillRect(3, 16, 18, 4); growing(k, id, 12, 17, +c.dataset.k); });
    if (art === 'hat' || art === 'outfit') preview(c, 28, 30, k => person(k, { ...lookOf(state), [art]: id }, 14, 28));
    if (art === 'emote') preview(c, 44, 48, k => emoteArt(k, id, 1));
    if (art === 'friend') preview(c, 20, 26, k => person(k, friends[id].look, 10, 24));
    if (art === 'spot') { const at = places.find(q => q.id === id); preview(c, 116, 92, k => { k.fillStyle = '#6ec6e8'; k.fillRect(0, 0, 116, 92); world.prepare(state); k.drawImage(world.street, Math.round(58 - at.x), 88 - world.ground); }); }
    if (art === 'look') preview(c, 16, 22, k => person(k, readLook(), 8, 21));
  }
}
let showGoals = false; // phones only: a wide screen always has room for the goals
function placeGoals() { $('#goals').classList.toggle('open', showGoals); document.body.style.setProperty('--below', `${Math.round($('#hud').getBoundingClientRect().bottom + 10)}px`); }
function render() {
  if (!playing) return;
  $('#hud').innerHTML = hud(state, stale, showGoals); paint($('#hud')); $('#goals').innerHTML = tracker(state); placeGoals();
  const [name, arg] = (page ?? '').split(':');
  if (panels[name]) {
    const at = panel.scrollTop, f = document.activeElement?.closest?.('#panel') && document.activeElement.dataset;
    const keep = panel.querySelectorAll(':scope > :is(.toasts, .meal, .level-up)'); panel.innerHTML = panels[name](state, tab, volume, arg); panel.append(...keep); paint(panel); panel.scrollTop = at;
    if (f) ([...panel.querySelectorAll('button')].find(b => (f.act && b.dataset.act === f.act && !b.disabled) || (f.tab && b.dataset.tab === f.tab) || (f.open && b.dataset.open === f.open) || (f.pick && b.dataset.pick === f.pick) || (f.nudge && b.dataset.nudge === f.nudge)) ?? panel.querySelector('.x'))?.focus(); arrange.show();
  }
}

/* ---------- title and character ---------- */
let look = { skin: 1, hair: 0, shirt: 0 };
const readLook = () => look;
const styler = (name, button) => `<form id="styler"><canvas data-art="look" data-id="me" role="img" aria-label="Your character"></canvas><div class="fields">
  <label>Your name<input id="name" maxlength="16" value="${esc(name)}" placeholder="Player" autocomplete="off"></label>
  ${[['skin', 'Skin', skins.map((c, i) => [`Tone ${i + 1}`, c])], ['hair', 'Hair', hairNames.map(n => [n])], ['shirt', 'Shirt', shirts.map((c, i) => [['Blue', 'Red', 'Green', 'Yellow', 'Purple', 'Pink'][i], c[0]])]].map(([k, t, os]) => `<fieldset><legend>${t}</legend>${os.map(([n, col], i) => `<label class="${col ? 'dot' : 'opt'}"><input type="radio" name="${k}" value="${i}" ${look[k] === i ? 'checked' : ''}><span ${col ? `style="background:${col}"` : ''}>${col ? `<i class="sr">${n}</i>` : n}</span></label>`).join('')}</fieldset>`).join('')}
  <button class="big">${button}</button></div></form>`;
function title() {
  playing = false; $('#title').hidden = false; $('#hud').hidden = $('#nav').hidden = $('#sign').hidden = $('#goals').hidden = $('#friends').hidden = $('#names').hidden = true;
  $('#title').innerHTML = `<h1>${svg(full)}</h1><p>Learn eleven coding languages with real jobs. Earn ringgit, fight bugs, and build a good life in a small Malaysian town.</p><div class="menu">${state ? `<button class="big" data-continue>Continue as ${esc(state.name)}</button><button data-new>New game</button>` : '<button class="big" data-new>Start playing</button>'}${isApp() ? '' : `<button data-full>${isFull() ? 'Leave full screen' : 'Full screen'}</button>`}</div>`;
}
async function goFull() { // the button says what comes next, so draw it again
  if (await toggleFull()) return;
  page = null; panel.innerHTML = panels.iphone(); paint(panel); if (!panel.open) panel.showModal();
}
onFull(() => { if (playing) render(); else { const had = document.activeElement?.matches('[data-full]'); title(); if (had) $('#title [data-full]')?.focus(); } });
function quit() { if (panel.open) panel.close(); together.pals.sync({ off: true }); keys.clear(); goal = null; world.emote = null; title(); together.leave(); $('#title button').focus(); toast(stale ? 'This browser does not save your game! Continue, and use Save to a file in Settings.' : 'Your game is saved. You can close this page now.', stale ? 'bad' : 'good'); }
const slots = { home: 'Home', food: 'Eat', jobs: 'Work', arcade: 'Play', tower: 'Tower', shop: 'Shop', bag: 'Bag', map: 'Map' };
function begin() {
  playing = true; page = null; $('#title').hidden = true; $('#hud').hidden = $('#nav').hidden = $('#goals').hidden = $('#friends').hidden = $('#names').hidden = false;
  $('#nav').innerHTML = Object.entries(slots).map(([id, name], i) => `<button data-open="${id}" aria-keyshortcuts="${i + 1}">${pic(id)}<span>${name}</span><kbd aria-hidden="true">${i + 1}</kbd></button>`).join(''); paint($('#nav'));
  world.x = 160; dispatch({ type: 'visit', date: localDate() }); street.focus(); together.pals.sync();
}
function creator(first) {
  page = null; look = { ...(first ? { skin: 1, hair: 0, shirt: 0 } : state.look) };
  panel.innerHTML = head(first ? 'Who are you?' : 'Change your look', first && state ? 'Starting a new game replaces the one saved here.' : '') + `<div class="body">${styler(first ? '' : state.name, first ? 'Move to the kampung' : 'Save changes')}</div>`;
  paint(panel); if (!panel.open) panel.showModal();
  $('#styler').addEventListener('input', () => { for (const k of ['skin', 'hair', 'shirt']) look[k] = +$(`[name=${k}]:checked`).value; paint(panel); });
  $('#styler').addEventListener('submit', e => {
    e.preventDefault(); const name = $('#name').value;
    if (!first) { dispatch({ type: 'restyle', name, look }); return show('me'); }
    put(newGame({ name, look, seed: crypto.getRandomValues(new Uint32Array(1))[0] })); begin();
    panel.innerHTML = head(`Selamat datang, ${esc(state.name)}!`) + `<div class="body welcome"><p>You just moved here with <b>${rm(state.money)}</b> and a rented room.</p><ol><li><b>Work.</b> Pick a job at the Kode office and solve it by typing real code. Each one teaches you what you need first.</li><li><b>Earn.</b> Good work pays ringgit and opens harder jobs.</li><li><b>Live.</b> Eat, sleep, and spend your money on a home, a ride and a cat.</li><li><b>Play.</b> Every job also gives you tickets for the arcade and the lake. Fight bugs in the tower, and look for something shiny on the street.</li></ol><div class="row"><button class="big" data-first>Take my first job</button><button data-close>Look around first</button></div></div>`;
  });
}

/* ---------- input ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.floor && b.closest('#panel')) return play.climb(+d.floor);
  if (!d.act && !d.open && !('answer' in d) && !('duck' in d) && !('tea' in d) && !('line' in d) && !('card' in d) && !d.emote && b.id !== 'pull') beep('close' in d ? 'close' : 'click');
  if ('close' in d) { page = b.closest('#work, #play') ? page : null; b.closest('dialog').close(); }
  else if (d.act) { const a = JSON.parse(d.act), ok = dispatch(a); if (ok && d.then) show(d.then); else if (ok && a.type === 'chat') typeOut(panel.querySelector('[data-say]')); }
  else if (d.emote) perform(d.emote);
  else if (d.ride) { world.x = places.find(p => p.id === d.ride).x; goal = null; page = null; panel.close(); beep('bus'); document.body.classList.remove('travel'); void document.body.offsetWidth; document.body.classList.add('travel'); }
  else if (d.open) show(d.open);
  else if ('full' in d) goFull();
  else if ('quit' in d) quit();
  else if ('lepak' in d && b.closest('#panel')) lepak();
  else if ('friends' in d && b.closest('#panel')) { panel.close(); together.open(); }
  else if (d.job) startJob(d.job);
  else if (d.game) play.open(d.game);
  else if (d.fish && b.closest('#panel')) play.fish();
  else if ('pat' in d) { const mine = petNames.filter(x => state.things.includes(x)), id = mine[Math.floor(Math.random() * mine.length)]; if (dispatch({ type: 'pat' })) { beep({ itik: 'duckling', gajah: 'bounce', kancil: 'hen' }[id] ?? id); toast(`<b>${things[id].name}</b> ${{ cat: 'purrs like a tiny motorbike.', chicken: 'allows it. Once.', rabbit: 'does a happy jump.', turtle: 'smiles. Slowly.', bird: 'says “git push!”', goat: 'tries to eat your sleeve.', itik: 'falls asleep in your hand.', kancil: 'pretends not to like it.', gajah: 'gives you a hug with its trunk.' }[id]}`, 'good'); } }
  else if (d.tab) { tab = d.tab; render(); }
  else if ('goals' in d) { showGoals = !showGoals; render(); $('#hud [data-goals]').focus(); }
  else if ('new' in d) creator(true);
  else if ('continue' in d) begin();
  else if ('first' in d) { page = 'jobs'; tab = 'all'; world.x = 485; startJob('lin-1'); render(); }
  else if ('style' in d) creator(false);
  else if ('export' in d) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' })); a.download = 'wau-code-save.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
});
document.addEventListener('change', async e => {
  if (e.target.id === 'song') { volume.song = e.target.value; keepVolume(); return; }
  if (e.target.id !== 'import' || !e.target.files[0]) return;
  try { const s = clean(JSON.parse(await e.target.files[0].text())); put(s); dispatch({ type: 'visit', date: localDate() }); toast(`Welcome back, <b>${esc(s.name)}</b>.`, 'good'); } catch { toast('That file is not a Wau Code save.', 'bad'); }
});
const keepVolume = () => { sound.level(volume); try { store.setItem(KEY + '-volume', JSON.stringify(volume)); } catch { /* the choice lasts until the page closes */ } };
const desk = e => e.target.closest('#duel') ? duel.bench : e.target.closest('#crew') ? crew.bench : work;
document.addEventListener('input', e => { const k = e.target.dataset?.volume; if (k) { volume[k] = +e.target.value; keepVolume(); if (k === 'fx') beep('coin'); } if (e.target.id === 'code') desk(e).keep(); });
document.addEventListener('submit', e => { if (e.target.id === 'prompt') { e.preventDefault(); const l = e.target.querySelector('#line'), w = desk(e); if (w.busy) return; const v = l.value; l.value = ''; w.type(v); } });
panel.addEventListener('close', () => { if (panel.open) return; $('#toasts').append(...panel.querySelectorAll('.toast')); page = null; if (playing) street.focus(); });
addEventListener('storage', e => { if (e.key === KEY && e.newValue && playing) { try { state = clean(JSON.parse(e.newValue)); render(); } catch { /* keep playing with what we have */ } } }); // another tab saved
document.addEventListener('visibilitychange', () => { keys.clear(); if (document.hidden) together.tell(true); sound.hide(document.hidden); if (!document.hidden && playing) dispatch({ type: 'visit', date: localDate() }); });
addEventListener('blur', () => keys.clear());
const dirs = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 };
addEventListener('keydown', e => {
  if (!playing || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (dirs[e.key]) { keys.add(dirs[e.key]); goal = null; e.preventDefault(); }
  else if (['Enter', ' ', 'e', 'E', 'ArrowUp'].includes(e.key) && e.target === street) { const p = near(); if (p) { e.preventDefault(); enter(p.id); } }
  else if (e.repeat) return; // a key that is held down must not open what it just closed
  else if (e.key === 'Escape') { e.preventDefault(); show('menu'); }
  else if (e.key === 'f' || e.key === 'F') goFull();
  else if (e.key === 'q' || e.key === 'Q') show('emotes');
  else if (/^[1-8]$/.test(e.key)) show(Object.keys(slots)[e.key - 1]);
});
addEventListener('keyup', e => { if (dirs[e.key]) keys.delete(dirs[e.key]); });
street.addEventListener('pointerdown', e => { if (!playing) return; const x = world.toWorld(e.offsetX), who = Object.keys(friends).find(id => Math.abs((world.at?.[id] ?? -99) - x) < 9), low = e.offsetY / world.scale > world.ground - 6, p = low && shiny(x) ? shiny(x) : who ? { id: 'friend:' + who, x: world.at[who] } : places.find(q => Math.abs(q.x - x) < q.half); goal = { x: walkable(p ? p.x : x, world.x), open: p && (p.id === 'dig' || e.offsetY / world.scale < world.ground + 10) ? p.id : null }; });
const enter = id => id === 'dig' ? dispatch({ type: 'dig' }) : show(id), shiny = x => { const d = digSpot(state, 40, 1590); return d !== null && Math.abs(d - x) < 9 ? { id: 'dig', x: d } : null; };
const near = () => shiny(world.x) ?? places.find(p => Math.abs(p.x - world.x) < p.half) ?? (world.near && { id: 'friend:' + world.near.id, person: world.near });

/* ---------- the loop ---------- */
let last = 0, walked = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  const t = ms / 1000, dt = Math.min(0.05, t - last); last = t;
  sound.song(currentSong()); sound.rain(playing && eventOf(state) === 'rain' && !$('#work').open);
  numberLines(document.querySelector('dialog[open] #code'));
  if ($('#work').open || $('#play').open || $('#duel').open || $('#crew').open) return together.tell(true); // nothing to see behind the desk
  const s = playing ? state : demo;
  if (playing && !panel.open && !$('#visit').open) {
    let dir = (keys.has(1) ? 1 : 0) - (keys.has(-1) ? 1 : 0); const step = SPEED * vehicles[s.vehicle].speed * dt;
    if (goal && !dir) { const d = goal.x - world.x; if (Math.abs(d) <= step) { world.x = goal.x; const { open } = goal; goal = null; if (open) enter(open); } else dir = Math.sign(d); }
    world.moving = !!dir; if (dir) { world.emote = null; if ((walked += dt) > 0.27) { walked = 0; if (s.vehicle === 'walk') beep('step'); } world.face = dir < 0; world.x = walkable(world.x + dir * step, world.x); }
  } else { world.moving = false; if (!playing) world.x = calm.matches ? 300 : 870 + Math.sin(t * 0.04 - 2.2) * 640; }
  if (playing) together.tell(); const others = playing ? together.others(dt) : []; world.draw(s, t, eventOf(s), calm.matches, others); together.label(others);
  if (playing) { const p = near(), sign = $('#sign'), text = !p ? '' : p.id === 'dig' ? 'Something shines here: press Enter or tap to dig' : p.person ? `${p.person.name}: “${p.person.lines[0]}” Press Enter or tap to talk` : `${p.name}: press Enter or tap to go in`; if (sign.textContent !== text) sign.textContent = text; sign.hidden = !text || panel.open; }
  if (panel.open && page === 'emotes' && !calm.matches) for (const c of panel.querySelectorAll('[data-art=emote]')) { const k = c.getContext('2d'); k.clearRect(0, 0, 44, 48); emoteArt(k, c.dataset.id, t % EMOTE); }
  together.drawTable(t);
  const mine = arrange.see(s); for (const [q, draw, who] of [['#room', drawRoom, mine], ['#living', drawLiving, mine], ['#their-room', drawRoom, together.pals.there], ['#their-living', drawLiving, together.pals.there]]) { const room = who && $(q); if (room) { if (room.width !== ROOM[0]) [room.width, room.height] = ROOM; draw(room.getContext('2d'), who, phaseOf(s), calm.matches ? 0 : t); arrange.mark(room, s); } }
}
new ResizeObserver(() => { world.resize(); placeGoals(); }).observe(street);
world.resize(); title(); requestAnimationFrame(frame);
