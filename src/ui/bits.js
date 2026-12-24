import { achievements, crops, events, fish, foods, friends, games, hats, hearts, homes, items, outfits, quests, ranks, rarity, things, tiers, vehicles } from '../game/content.js';
import { canGive, canTalk, heartsOf, plotsOf, prizeFor, sellPrice, skillsAt, energyCost, eventOf, isDaily, isOpen, nextRank, payFor, price, doneCount } from '../game/rules.js';
import { jobs, skills } from '../jobs/index.js';
import { songs } from '../sound/songs.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const rm = n => 'RM' + n.toLocaleString('en-MY');
export const art = (kind, id, label = '') => `<canvas class="art art-${kind}" data-art="${kind}" data-id="${id}"${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'}></canvas>`;
const act = a => `data-act="${esc(JSON.stringify(a))}"`;
export const head = (title, sub = '') => `<header class="plate"><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}<button class="x" data-close aria-label="Close">✕</button></header>`;

export function confetti(el) { // a short burst of paper, then it cleans up after itself
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'), k = c.getContext('2d'), W = c.width = 240, H = c.height = 160; c.className = 'confetti'; el.append(c);
  const bits = Array.from({ length: 90 }, (_, i) => ({ x: W / 2, y: H * 0.55, a: (Math.random() - 0.5) * 190, b: -60 - Math.random() * 130, q: ['#e0383e', '#ffc531', '#4be08a', '#6ec6e8', '#f28bb0', '#fff'][i % 6] })); let last = performance.now(), t = 0;
  const go = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; k.clearRect(0, 0, W, H); for (const p of bits) { p.b += 170 * dt; p.a *= 0.985; p.x += p.a * dt; p.y += p.b * dt; k.fillStyle = p.q; k.fillRect(Math.round(p.x), Math.round(p.y), 3, Math.sin(t * 9 + p.a) > 0 ? 3 : 1); } if (t < 2.4 && c.isConnected) requestAnimationFrame(go); else c.remove(); }; requestAnimationFrame(go);
}
const love = n => `<span class="hearts" role="img" aria-label="${n} of 3 hearts">${'♥'.repeat(n)}${'♡'.repeat(3 - n)}</span>`;
const board = s => `<h3 class="group">Town board</h3><ul class="quests">${s.quests.map(q => { const d = quests[q.id], k = q.done ? d.n : Math.max(0, Math.min(d.n, d.of(s) - q.from)); return `<li class="${q.done ? 'got' : ''}"><b>${d.text}</b><progress value="${k}" max="${d.n}"></progress><small>${q.done ? 'Done ✓ New goal tomorrow' : `${k} of ${d.n}. Pays ${rm(d.pay)} and 1 ticket`}</small></li>`; }).join('')}</ul>`;
const bagRow = (s, id) => card(art('item', id), `${items[id].name} <small>× ${s.bag[id]}</small>`, `Sells for ${rm(sellPrice(s, id))} each`, `<button ${act({ type: 'sell', id })}>Sell one</button>${s.bag[id] > 1 ? `<button ${act({ type: 'sell', id, all: true })}>Sell all for ${rm(sellPrice(s, id) * s.bag[id])}</button>` : ''}`);
const bag = s => `<h3 class="group">Your bag</h3>${events[eventOf(s)].sell ? `<p class="note good">${events[eventOf(s)].text}</p>` : ''}${Object.keys(s.bag).length ? `<ul class="cards">${Object.keys(s.bag).map(id => bagRow(s, id)).join('')}</ul>` : '<p class="note">Empty. Fish at the lake or grow something in your garden. You can sell it, or give it to a friend.</p>'}`;
const album = (all, got) => `<ul class="album">${Object.keys(all).map(id => `<li class="${got[id] ? '' : 'unknown'}">${art('item', id)}<b>${got[id] ? all[id].name : '???'}</b><small>${got[id] ? `${got[id]} so far` : all[id].rare === undefined ? 'Not grown yet' : rarity[all[id].rare]}</small></li>`).join('')}</ul>`;

function buyButton(s, kind, id, owned, using) {
  if (using) return `<span class="tag on">${kind === 'hat' || kind === 'outfit' ? 'Wearing' : 'In use'}</span>`;
  if (owned) return kind === 'thing' ? '<span class="tag on">Yours</span>' : `<button ${act({ type: 'use', kind, id })}>${{ home: 'Move in', hat: 'Wear', outfit: 'Wear' }[kind] ?? 'Use this'}</button>`;
  const p = price(s, kind, id), short = p - s.money;
  return `<button class="buy" ${act({ type: 'buy', kind, id })} ${short > 0 ? 'disabled' : ''}>Buy for ${rm(p)}</button>${short > 0 ? `<small>${rm(short)} to go</small>` : ''}`;
}
const card = (pic, name, about, foot, cls = '') => `<li class="card ${cls}">${pic}<div><h3>${name}</h3><p>${about}</p><div class="foot">${foot}</div></div></li>`;

export const panels = {
  home(s) {
    const cost = homes[s.home].sleep;
    return head(homes[s.home].name) + `<div class="body"><canvas id="room" role="img" aria-label="Your room"></canvas>
      <canvas id="living" role="img" aria-label="Your living room"></canvas>
      <div class="row"><button class="big" ${act({ type: 'sleep' })}>Sleep until morning</button><p>Free. Starts day ${s.day + 1} with ${cost + s.things.reduce((n, t) => n + (things[t].perk?.sleep ?? 0), 0)} energy, and maybe a surprise.</p></div>
      ${s.things.some(t => ['room', 'living'].includes(things[t].where)) ? '' : '<p class="note">It is a bit empty. The Kedai sells things for both rooms.</p>'}${s.things.some(t => things[t].where === 'pet') ? '<div class="row"><button data-pat>Pat your pets</button></div>' : ''}</div>`;
  },
  food(s) {
    const ev = eventOf(s);
    return head('Kopitiam Rosnah', 'Food gives you energy. While you are well fed, jobs pay 10% more.') + `<div class="body">${events[ev].food ? `<p class="note good">${events[ev].text}</p>` : ''}<ul class="cards">
      ${Object.entries(foods).filter(([, f]) => !f.only || f.only === ev).map(([id, f]) => { const p = price(s, 'food', id); return card(art('food', id), f.name, `+${f.energy} energy, well fed for ${f.fed} job${f.fed > 1 ? 's' : ''}`, `<button class="buy" ${act({ type: 'eat', id })} ${p > s.money ? 'disabled' : ''}>Eat for ${rm(p)}</button>${s.eaten[id] ? '' : '<span class="tag">New</span>'}`, f.only ? 'rare' : ''); }).join('')}</ul></div>`;
  },
  shop(s) {
    const group = (w, title) => `<h3 class="group">${title}</h3><ul class="cards">${Object.entries(things).filter(([, t]) => t.where === w).map(([id, t]) => card(art('thing', id), t.name, t.about, buyButton(s, 'thing', id, s.things.includes(id)))).join('')}</ul>`;
    return head('Kedai Serbaguna', 'Things you buy really appear in the town and in your room.') + `<div class="body">${events[eventOf(s)].things ? `<p class="note good">${events[eventOf(s)].text}</p>` : ''}${group('room', 'For your room')}${group('living', 'For your living room')}${group('pet', 'Pets')}${group('gear', 'Tools')}${group('street', 'For going out')}${group('town', 'Gifts for the town')}</div>`;
  },
  cars: s => head('Uncle Lim Motor', 'Faster ways to get around the street.') + `<div class="body"><ul class="cards">${Object.entries(vehicles).map(([id, v]) => card(art('vehicle', id), v.name, v.about, buyButton(s, 'vehicle', id, s.vehicles.includes(id), s.vehicle === id))).join('')}</ul></div>`,
  houses: s => head('Rumah Agent', 'Better homes mean better sleep.') + `<div class="body"><ul class="cards wide">${Object.entries(homes).map(([id, h]) => card(art('home', id), h.name, h.about, buyButton(s, 'home', id, s.homes.includes(id), s.home === id))).join('')}</ul></div>`,

  butik(s) {
    const list = (kind, all, own) => `<ul class="cards">${Object.entries(all).map(([id, h]) => { const has = s[own].includes(id); return card(art(kind, id), h.name, h.from && !has ? `A present from ${friends[h.from].name}, when you are best friends` : has ? 'In your wardrobe' : 'New in the window', h.from && !has ? '' : buyButton(s, kind, id, has, s[kind] === id)); }).join('')}</ul>`;
    return head('Butik Mei', 'Hats and shirts. Everybody in town sees what you wear.') + `<div class="body"><h3 class="group">Hats</h3>${list('hat', hats, 'hats')}<h3 class="group">Shirts</h3>${list('outfit', outfits, 'outfits')}</div>`;
  },
  arcade: s => head('Arked', `You have ${s.tickets} ticket${s.tickets === 1 ? '' : 's'}. Every job gives you more.`) + `<div class="body">${events[eventOf(s)].prize ? `<p class="note good">${events[eventOf(s)].text}</p>` : ''}<ul class="jobs">${Object.entries(games).map(([id, g]) => `<li><button class="job" data-game="${id}"><span class="what"><b>${g.name}</b><small>${g.about}</small></span><span class="pay">${s.tickets ? `up to ${rm(prizeFor(s, id, 1e6))}` : 'for fun'}<small>${s.best[id] ? `Best ${s.best[id]}${s.best[id] > g.rival ? ' ★' : ''}` : 'New'}</small></span></button></li>`).join('')}</ul></div>`,
  garden(s) {
    const beds = Array.from({ length: plotsOf(s) }, (_, i) => s.garden[i] ?? null), empty = beds.indexOf(null);
    return head('Your garden', 'Plants grow each time you finish a job.') + `<div class="body"><ul class="beds">${beds.map((g, i) => { const c = g && crops[g.id], left = g && c.grow - g.grown; return `<li>${g ? `<canvas class="art art-item" data-art="bed" data-id="${g.id}" data-k="${g.grown / c.grow}" aria-hidden="true"></canvas><b>${c.name}</b>${left ? `<small>${left} more job${left > 1 ? 's' : ''}</small>` : `<button class="big" ${act({ type: 'harvest', plot: i })}>Harvest</button>`}` : '<div class="soil"></div><b>Empty bed</b><small>Pick a seed below</small>'}</li>`; }).join('')}</ul>
      <h3 class="group">Seeds</h3><ul class="cards">${Object.entries(crops).map(([id, c]) => { const p = price(s, 'seed', id); return card(art('item', id), c.name, `Ready after ${c.grow} job${c.grow > 1 ? 's' : ''}. Sells for ${rm(sellPrice(s, id))}`, `<button class="buy" ${act({ type: 'plant', plot: empty, id })} ${empty < 0 || p > s.money ? 'disabled' : ''}>Plant for ${rm(p)}</button>${empty < 0 ? '<small>No empty bed</small>' : ''}`); }).join('')}</ul>${bag(s)}<h3 class="group">Plants you have grown</h3>${album(crops, s.grown)}</div>`;
  },
  lake: s => head('The lake', 'Good timing brings better fish.') + `<div class="body"><p>Wait for the float to go down, press, then stop the marker in the green. Yellow is perfect.</p><div class="row"><button class="big" data-fish="1" ${s.tickets ? '' : 'disabled'}>Cast your line</button><p>${s.tickets ? `A catch uses 1 ticket. You have ${s.tickets}.` : 'You have no tickets. Finish a job to get more.'}</p></div>${bag(s)}<h3 class="group">Fish you have caught</h3>${album(fish, s.caught)}</div>`,
  map(s) {
    const place = ([id, name, text]) => `<li><button class="spot" data-open="${id}"><canvas data-art="spot" data-id="${id}" aria-hidden="true"></canvas><b>${name}</b><small>${text}</small></button></li>`;
    return head('Kampung Kode', 'Go anywhere, or see who you could visit.') + `<div class="body">${board(s)}<h3 class="group">Places</h3><ul class="spots">${[['home', 'Home', 'Sleep'], ['food', 'Kopitiam', 'Eat'], ['jobs', 'Kode office', 'Work'], ['shop', 'Kedai', 'Furniture, pets, gifts'], ['cars', 'Motor', 'Vehicles'], ['houses', 'Rumah Agent', 'Homes'], ['butik', 'Butik Mei', 'Hats and shirts'], ['arcade', 'Arked', 'Games and prizes'], ['garden', 'Garden', 'Grow and sell'], ['lake', 'Lake', 'Fish and sell']].map(place).join('')}</ul>
      <h3 class="group">People</h3><ul class="spots people">${Object.entries(friends).map(([id, f]) => `<li><button class="spot" data-open="friend:${id}"><canvas data-art="friend" data-id="${id}" aria-hidden="true"></canvas><b>${f.name}</b>${love(heartsOf(s, id))}${canTalk(s, id) ? '<small>Has time to talk</small>' : '<small>You talked already</small>'}</button></li>`).join('')}</ul></div>`;
  },
  friend(s, _, _s, id) {
    const f = friends[id], h = heartsOf(s, id), pts = s.friends[id] ?? 0, next = hearts[h], talked = !canTalk(s, id), mine = Object.keys(s.bag);
    return head(f.name, `Likes ${f.likesText}.`) + `<div class="body"><div class="meet"><canvas data-art="friend" data-id="${id}" role="img" aria-label="${f.name}"></canvas><div><p class="says">“${talked ? f.lines[s.stats.chats % f.lines.length] : 'Hello! Do you have a minute?'}”</p><p>${love(h)} ${next ? `<progress value="${pts}" max="${next}"></progress>` : 'Best friends'}</p></div></div>
      <div class="row">${talked ? '<p class="note">You just talked. Finish a job, then say hello again.</p>' : `<button class="big" ${act({ type: 'chat', id })}>Talk</button>`}</div>
      <h3 class="group">Give a gift</h3>${!canGive(s, id) ? '<p class="note">One gift between jobs is plenty.</p>' : mine.length ? `<ul class="gifts">${mine.map(i => `<li><button ${act({ type: 'gift', id, item: i })}>${art('item', i)}<span>${items[i].name}</span></button></li>`).join('')}</ul>` : '<p class="note">Your bag is empty. Catch a fish or grow a plant first.</p>'}
      ${h ? `<h3 class="group">What you know about ${f.name}</h3>${f.story.slice(0, h).map(x => `<p class="note good">“${x}”</p>`).join('')}` : ''}</div>`;
  },

  jobs(s, tab) {
    const list = jobs.filter(j => tab === 'all' ? isOpen(s, j) : j.skill === tab), left = jobs.filter(j => isOpen(s, j) && !s.done[j.id]);
    list.sort((a, b) => isDaily(s, b.id) - isDaily(s, a.id) || (tab === 'all' ? !!s.done[a.id] - !!s.done[b.id] : 0) || a.tier - b.tier);
    const item = j => {
      const open = isOpen(s, j), done = s.done[j.id], daily = isDaily(s, j.id), need = 2 - doneCount(s, j.skill, j.tier - 1);
      return `<li><button class="job ${j.skill} ${open ? '' : 'locked'} ${daily ? 'daily' : ''}" ${open ? `data-job="${j.id}"` : 'disabled'}><span class="chip">${skills[j.skill]}</span><span class="what"><b>${esc(j.title)}</b><small>${open ? `${daily ? '<em>Job of the day</em> ' : ''}For ${esc(j.client)}. ${tiers[j.tier].name}, uses ${energyCost(s, j)} energy` : `Finish ${need} more ${tiers[j.tier - 1].name} ${skills[j.skill]} job${need > 1 ? 's' : ''} to open this`}</small></span><span class="pay">${open ? rm(payFor(s, j).pay) : 'Locked'}${done ? '<small>Done ✓</small>' : ''}</span></button></li>`;
    };
    const tabs = { all: 'Open jobs', ...skills }, ev = events[eventOf(s)];
    return head('Kode office', `${left.length ? `${left.length} new job${left.length > 1 ? 's' : ''} waiting for you.` : 'No new jobs right now. Practice jobs still pay.'}`) + `<div class="body">
      <div class="tabs" role="group" aria-label="Choose a skill">${Object.entries(tabs).map(([k, v]) => `<button data-tab="${k}" aria-pressed="${k === tab}">${v}${k === 'all' ? '' : ` <small>${doneCount(s, k)}/${jobs.filter(j => j.skill === k).length}</small>`}</button>`).join('')}</div>
      ${ev.skill ? `<p class="note good">${ev.name}: ${ev.text}</p>` : ''}<ul class="jobs">${list.map(item).join('')}</ul></div>`;
  },

  me(s, _, volume) {
    const r = nextRank(s), got = new Set(s.badges);
    const bar = (label, v, max) => `<li><span>${label}</span><progress value="${Math.min(v, max)}" max="${max}"></progress><span>${Math.min(v, max)}/${max}</span></li>`;
    return head(esc(s.name), `${ranks[s.rank].name}, day ${s.day}. Earned ${rm(s.stats.earned)} so far.`) + `<div class="body">
      <h3 class="group">${r ? `Next promotion: ${r.name}` : 'You reached the highest rank'}</h3>${r ? `<ul class="bars">${bar('Experience', s.xp, r.xp)}${Object.entries(skills).map(([k, v]) => bar(`${v} jobs`, doneCount(s, k), r.each)).join('')}</ul><p class="note">You need ${r.each} job${r.each > 1 ? 's' : ''} in any ${r.skills ?? 4} skills. You have that in ${skillsAt(s, r.each)}.</p>` : ''}
      <h3 class="group">Settings</h3><div class="mixer"><label>Music<input type="range" min="0" max="10" data-volume="music" value="${volume.music}"></label><label>Sounds<input type="range" min="0" max="10" data-volume="fx" value="${volume.fx}"></label>${s.things.includes('radio') ? `<label>Radio<select id="song"><option value="">Fits the moment</option>${Object.entries(songs).map(([id, x]) => `<option value="${id}" ${volume.song === id ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label>` : ''}</div><div class="row"><button data-style>Change your look</button><button data-export>Save to a file</button><label class="button">Load from a file<input type="file" id="import" accept=".json,application/json"></label></div>
      <p class="note">Your game saves by itself in this browser. Save to a file to keep a copy or move to another device.</p>
      <h3 class="group">Achievements <small>${got.size} of ${achievements.length}</small></h3>${[...new Set(achievements.map(a => a.group))].map(g => { const list = achievements.filter(a => a.group === g); return `<details ${list.some(a => got.has(a.id)) ? 'open' : ''}><summary>${g} <small>${list.filter(a => got.has(a.id)).length} of ${list.length}</small></summary><ul class="badges">${list.map(a => `<li class="${got.has(a.id) ? 'got' : ''}"><b>${a.name}</b><small>${a.secret && !got.has(a.id) ? 'A secret. Keep exploring' : a.text}</small></li>`).join('')}</ul></details>`; }).join('')}</div>`;
  },
};
export const hud = (s, stale) => `<button class="who" data-open="me"><canvas data-art="face" data-id="me" aria-hidden="true"></canvas><span><b>${esc(s.name)}</b><small>${ranks[s.rank].name}</small></span></button>
  <span class="stat money" aria-label="Money">${rm(s.money)}</span>
  <span class="stat energy"><span>Energy ${s.energy}</span><progress value="${s.energy}" max="${Math.max(100, homes[s.home].sleep, s.energy)}">${s.energy}</progress></span>
  <span class="stat tickets">${s.tickets} ticket${s.tickets === 1 ? '' : 's'}</span>
  <span class="stat day">Day ${s.day}: ${events[eventOf(s)].name}</span>
  ${s.fed ? `<span class="stat fed">Well fed (${s.fed})</span>` : ''}${s.combo > 1 ? `<span class="stat hot">Hot streak ${s.combo}</span>` : ''}${s.streak.count ? `<span class="stat streak">${s.streak.count} day streak</span>` : ''}${stale ? '<span class="stat warn">Not saving! Use Save to a file</span>' : ''}`;
