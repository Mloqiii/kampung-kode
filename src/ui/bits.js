import { achievements, events, foods, homes, ranks, things, tiers, vehicles } from '../game/content.js';
import { energyCost, eventOf, isDaily, isOpen, nextRank, payFor, price, doneCount } from '../game/rules.js';
import { jobs, skills } from '../jobs/index.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const rm = n => 'RM' + n.toLocaleString('en-MY');
export const art = (kind, id, label = '') => `<canvas class="art art-${kind}" data-art="${kind}" data-id="${id}"${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'}></canvas>`;
const act = a => `data-act="${esc(JSON.stringify(a))}"`;
export const head = (title, sub = '') => `<header class="plate"><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}<button class="x" data-close aria-label="Close">✕</button></header>`;

function buyButton(s, kind, id, owned, using) {
  if (using) return '<span class="tag on">In use</span>';
  if (owned) return kind === 'thing' ? '<span class="tag on">Yours</span>' : `<button ${act({ type: 'use', kind, id })}>${kind === 'home' ? 'Move in' : 'Use this'}</button>`;
  const p = price(s, kind, id), short = p - s.money;
  return `<button class="buy" ${act({ type: 'buy', kind, id })} ${short > 0 ? 'disabled' : ''}>Buy for ${rm(p)}</button>${short > 0 ? `<small>${rm(short)} to go</small>` : ''}`;
}
const card = (pic, name, about, foot, cls = '') => `<li class="card ${cls}">${pic}<div><h3>${name}</h3><p>${about}</p><div class="foot">${foot}</div></div></li>`;

export const panels = {
  home(s) {
    const cost = homes[s.home].sleep;
    return head(homes[s.home].name) + `<div class="body"><canvas id="room" role="img" aria-label="Your room"></canvas>
      <div class="row"><button class="big" ${act({ type: 'sleep' })}>Sleep until morning</button><p>Free. Starts day ${s.day + 1} with ${cost + s.things.reduce((n, t) => n + (things[t].perk?.sleep ?? 0), 0)} energy, and maybe a surprise.</p></div>
      ${s.things.some(t => things[t].where === 'room') ? '' : '<p class="note">It is a bit empty. The Kedai sells things for your room.</p>'}</div>`;
  },
  food(s) {
    const ev = eventOf(s);
    return head('Kopitiam Rosnah', 'Food gives you energy. While you are well fed, jobs pay 10% more.') + `<div class="body">${events[ev].food ? `<p class="note good">${events[ev].text}</p>` : ''}<ul class="cards">
      ${Object.entries(foods).filter(([, f]) => !f.only || f.only === ev).map(([id, f]) => { const p = price(s, 'food', id); return card(art('food', id), f.name, `+${f.energy} energy, well fed for ${f.fed} job${f.fed > 1 ? 's' : ''}`, `<button class="buy" ${act({ type: 'eat', id })} ${p > s.money ? 'disabled' : ''}>Eat for ${rm(p)}</button>${s.eaten[id] ? '' : '<span class="tag">New</span>'}`, f.only ? 'rare' : ''); }).join('')}</ul></div>`;
  },
  shop(s) {
    const group = (w, title) => `<h3 class="group">${title}</h3><ul class="cards">${Object.entries(things).filter(([, t]) => t.where === w).map(([id, t]) => card(art('thing', id), t.name, t.about, buyButton(s, 'thing', id, s.things.includes(id)))).join('')}</ul>`;
    return head('Kedai Serbaguna', 'Things you buy really appear in the town and in your room.') + `<div class="body">${events[eventOf(s)].things ? `<p class="note good">${events[eventOf(s)].text}</p>` : ''}${group('room', 'For your room')}${group('street', 'For going out')}${group('town', 'Gifts for the town')}</div>`;
  },
  cars: s => head('Uncle Lim Motor', 'Faster ways to get around the street.') + `<div class="body"><ul class="cards">${Object.entries(vehicles).map(([id, v]) => card(art('vehicle', id), v.name, v.about, buyButton(s, 'vehicle', id, s.vehicles.includes(id), s.vehicle === id))).join('')}</ul></div>`,
  houses: s => head('Rumah Agent', 'Better homes mean better sleep.') + `<div class="body"><ul class="cards wide">${Object.entries(homes).map(([id, h]) => card(art('home', id), h.name, h.about, buyButton(s, 'home', id, s.homes.includes(id), s.home === id))).join('')}</ul></div>`,

  jobs(s, tab) {
    const list = jobs.filter(j => tab === 'all' ? isOpen(s, j) : j.skill === tab), left = jobs.filter(j => isOpen(s, j) && !s.done[j.id]);
    list.sort((a, b) => isDaily(s, b.id) - isDaily(s, a.id) || (tab === 'all' ? !!s.done[a.id] - !!s.done[b.id] : 0) || a.tier - b.tier);
    const item = j => {
      const open = isOpen(s, j), done = s.done[j.id], daily = isDaily(s, j.id), need = 2 - doneCount(s, j.skill, j.tier - 1);
      return `<li><button class="job ${j.skill} ${open ? '' : 'locked'} ${daily ? 'daily' : ''}" ${open ? `data-job="${j.id}"` : 'disabled'}><span class="chip">${skills[j.skill]}</span><span class="what"><b>${esc(j.title)}</b><small>${open ? `${daily ? '<em>Job of the day</em> ' : ''}For ${esc(j.client)}. ${tiers[j.tier].name}, uses ${energyCost(s, j)} energy` : `Finish ${need} more ${tiers[j.tier - 1].name} ${skills[j.skill]} job${need > 1 ? 's' : ''} to open this`}</small></span><span class="pay">${open ? rm(payFor(s, j).pay) : 'Locked'}${done ? '<small>Done ✓</small>' : ''}</span></button></li>`;
    };
    const tabs = { all: 'Open jobs', ...skills }, ev = events[eventOf(s)];
    return head('Kode office', `${left.length ? `${left.length} new job${left.length > 1 ? 's' : ''} waiting for you.` : 'No new jobs right now. Practice jobs still pay.'}`) + `<div class="body">
      <div class="tabs" role="group" aria-label="Choose a skill">${Object.entries(tabs).map(([k, v]) => `<button data-tab="${k}" aria-pressed="${k === tab}">${v}${k === 'all' ? '' : ` <small>${doneCount(s, k)}/12</small>`}</button>`).join('')}</div>
      ${ev.skill ? `<p class="note good">${ev.name}: ${ev.text}</p>` : ''}<ul class="jobs">${list.map(item).join('')}</ul></div>`;
  },

  me(s, _, sound) {
    const r = nextRank(s), got = new Set(s.badges);
    const bar = (label, v, max) => `<li><span>${label}</span><progress value="${Math.min(v, max)}" max="${max}"></progress><span>${Math.min(v, max)}/${max}</span></li>`;
    return head(esc(s.name), `${ranks[s.rank].name}, day ${s.day}. Earned ${rm(s.stats.earned)} so far.`) + `<div class="body">
      <h3 class="group">${r ? `Next promotion: ${r.name}` : 'You reached the highest rank'}</h3>${r ? `<ul class="bars">${bar('Experience', s.xp, r.xp)}${Object.entries(skills).map(([k, v]) => bar(`${v} jobs`, doneCount(s, k), r.each)).join('')}</ul>` : ''}
      <h3 class="group">Achievements <small>${got.size} of ${achievements.length}</small></h3><ul class="badges">${achievements.map(a => `<li class="${got.has(a.id) ? 'got' : ''}"><b>${a.name}</b><small>${a.text}</small></li>`).join('')}</ul>
      <h3 class="group">Settings</h3><div class="row"><button data-sound>Sound: ${sound ? 'on' : 'off'}</button><button data-style>Change your look</button><button data-export>Save to a file</button><label class="button">Load from a file<input type="file" id="import" accept=".json,application/json"></label></div>
      <p class="note">Your game saves by itself in this browser. Save to a file to keep a copy or move to another device.</p></div>`;
  },
};
export const hud = (s, stale) => `<button class="who" data-open="me"><canvas data-art="face" data-id="me" aria-hidden="true"></canvas><span><b>${esc(s.name)}</b><small>${ranks[s.rank].name}</small></span></button>
  <span class="stat money" aria-label="Money">${rm(s.money)}</span>
  <span class="stat energy"><span>Energy ${s.energy}</span><progress value="${s.energy}" max="${Math.max(100, homes[s.home].sleep, s.energy)}">${s.energy}</progress></span>
  <span class="stat day">Day ${s.day}: ${events[eventOf(s)].name}</span>
  ${s.fed ? `<span class="stat fed">Well fed (${s.fed})</span>` : ''}${s.streak.count ? `<span class="stat streak">${s.streak.count} day streak</span>` : ''}${stale ? '<span class="stat warn">Not saving! Use Save to a file</span>' : ''}`;
