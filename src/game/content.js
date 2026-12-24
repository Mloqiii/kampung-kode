// Everything that can be bought, eaten, reached or happen. Prices are in ringgit.
export const tiers = {
  1: { name: 'Beginner', pay: 60, xp: 10, energy: 8 },
  2: { name: 'Junior', pay: 140, xp: 20, energy: 12 },
  3: { name: 'Skilled', pay: 300, xp: 35, energy: 16 },
  4: { name: 'Expert', pay: 550, xp: 50, energy: 22 },
};

export const ranks = [ // `each` is how many jobs you need in every skill
  { name: 'Intern', xp: 0, each: 0 },
  { name: 'Junior', xp: 50, each: 1 },
  { name: 'Executive', xp: 180, each: 2 },
  { name: 'Senior', xp: 420, each: 4 },
  { name: 'Team lead', xp: 800, each: 7 },
  { name: 'Village legend', xp: 1250, each: 10 },
];

export const homes = {
  room: { name: 'Rented room', price: 0, about: 'Small, but the wifi is good.', sleep: 80 },
  kampung: { name: 'Kampung house', price: 1500, about: 'Wooden house on stilts. Sleep fills your energy to 100.', sleep: 100 },
  terrace: { name: 'Terrace house', price: 5500, about: 'Two floors and a gate. Sleep fills your energy to 115.', sleep: 115 },
  bungalow: { name: 'Bungalow', price: 14000, about: 'Big garden, bigger smile. Sleep fills your energy to 130.', sleep: 130 },
};

export const vehicles = {
  walk: { name: 'On foot', price: 0, speed: 1, about: 'Free exercise.' },
  bicycle: { name: 'Bicycle', price: 150, speed: 1.4, about: 'Quicker than walking, and good for you.' },
  scooter: { name: 'Kapcai motorbike', price: 700, speed: 1.9, about: 'The true king of the road.' },
  hatchback: { name: 'Little hatchback', price: 3200, speed: 2.3, about: 'Fits five friends and one durian.' },
  pickup: { name: 'Pickup truck', price: 6500, speed: 2.5, about: 'Can carry everybody\'s furniture.' },
  sports: { name: 'Sports car', price: 15000, speed: 3.1, about: 'Loud. Yellow. Yours.' },
};

export const foods = {
  teh: { name: 'Teh tarik', price: 2, energy: 6, fed: 1 },
  roti: { name: 'Roti canai', price: 3, energy: 12, fed: 1 },
  nasi: { name: 'Nasi lemak', price: 6, energy: 22, fed: 2 },
  cendol: { name: 'Cendol', price: 5, energy: 16, fed: 1 },
  mee: { name: 'Mee goreng', price: 8, energy: 28, fed: 2 },
  satay: { name: 'Satay set', price: 14, energy: 42, fed: 3 },
  kandar: { name: 'Nasi kandar', price: 18, energy: 55, fed: 3 },
  durian: { name: 'Durian', price: 30, energy: 100, fed: 5, only: 'durian' },
};

export const things = {
  lamp: { name: 'Reading lamp', price: 40, where: 'room', about: 'Warm light for late nights.' },
  plant: { name: 'Monstera plant', price: 60, where: 'room', about: 'Looks good on video calls.' },
  fan: { name: 'Standing fan', price: 120, where: 'room', about: 'Jobs use 1 less energy.', perk: { energy: 1 } },
  books: { name: 'Bookshelf', price: 250, where: 'room', about: 'Your second hint is free too.', perk: { hints: 1 } },
  wau: { name: 'Wau kite', price: 180, where: 'room', about: 'A moon kite for the wall.' },
  coffee: { name: 'Kopi machine', price: 450, where: 'room', about: 'Wake up with 10 extra energy.', perk: { sleep: 10 } },
  sofa: { name: 'Rattan sofa', price: 600, where: 'room', about: 'Made for doing nothing.' },
  desk: { name: 'Two-screen desk', price: 1200, where: 'room', about: 'Jobs use 2 less energy.', perk: { energy: 2 } },
  tv: { name: 'Big TV', price: 900, where: 'room', about: 'For the badminton finals.' },
  cat: { name: 'Oyen the cat', price: 300, where: 'street', about: 'An orange cat that follows you everywhere.' },
  umbrella: { name: 'Red umbrella', price: 35, where: 'street', about: 'You carry it when it rains.' },
  trees: { name: 'Flower trees', price: 500, where: 'town', about: 'Plant them along the street for everyone.' },
  lights: { name: 'Street lanterns', price: 800, where: 'town', about: 'The whole street glows at night.' },
  mural: { name: 'Wall mural', price: 1500, where: 'town', about: 'A local artist paints the office wall.' },
};

// Chosen from the game day, so everyone on the same day number gets the same luck.
export const events = {
  normal: { weight: 34, name: 'A normal day', text: 'Clear skies over the kampung.' },
  rain: { weight: 14, name: 'Heavy rain', text: 'All food is half price at the kopitiam.', food: 0.5 },
  market: { weight: 12, name: 'Pasar malam', text: 'The night market is in town. Everything in the shop is 20% off.', things: 0.8 },
  sql: { weight: 8, name: 'Stocktake day', text: 'SQL jobs pay 50% more today.', skill: 'sql' },
  git: { weight: 8, name: 'Launch day', text: 'Git jobs pay 50% more today.', skill: 'git' },
  linux: { weight: 8, name: 'The server is down', text: 'Linux jobs pay 50% more today.', skill: 'linux' },
  python: { weight: 8, name: 'Robot week', text: 'Python jobs pay 50% more today.', skill: 'python' },
  durian: { weight: 5, name: 'Durian season', text: 'Rare! Durian is at the kopitiam, today only.' },
  rainbow: { weight: 3, name: 'Double rainbow', text: 'Very rare! Every job pays 50% more today.', skill: 'all' },
};

const n = o => Object.keys(o).length;
const doneIn = (s, skill) => Object.keys(s.done).filter(id => id.startsWith({ sql: 'sql-', git: 'git-', linux: 'lin-', python: 'py-' }[skill])).length;
const ach = (id, name, text, test) => ({ id, name, text, test });
export const achievements = [
  ach('first', 'First salary', 'Finish your first job', s => n(s.done) >= 1),
  ach('allround', 'Bit of everything', 'Finish a job in all four skills', s => ['sql', 'git', 'linux', 'python'].every(k => doneIn(s, k))),
  ach('sql', 'Query queen or king', 'Finish every SQL job', s => doneIn(s, 'sql') >= 12),
  ach('git', 'Never lost a file', 'Finish every Git job', s => doneIn(s, 'git') >= 12),
  ach('linux', 'Terminal velocity', 'Finish every Linux job', s => doneIn(s, 'linux') >= 12),
  ach('python', 'Snake charmer', 'Finish every Python job', s => doneIn(s, 'python') >= 12),
  ach('all', 'Kampung hero', 'Finish all 48 jobs', s => n(s.done) >= 48),
  ach('solo', 'All by myself', 'Finish 10 jobs without a hint', s => s.stats.noHint >= 10),
  ach('ask', 'Good question', 'Use a hint. Asking is how you learn', s => s.stats.hints >= 1),
  ach('retry', 'Never give up', 'Finish a job after 5 or more tries', s => s.stats.comeback >= 1),
  ach('busy', 'Busy bee', 'Finish 5 jobs in one game day', s => s.stats.bestDay >= 5),
  ach('expert', 'Not a beginner now', 'Finish an Expert job', s => s.stats.expert >= 1),
  ach('practice', 'Practice makes perfect', 'Do 10 practice jobs', s => s.stats.practice >= 10),
  ach('eat', 'Jom makan', 'Eat at the kopitiam', s => n(s.eaten) >= 1),
  ach('foodie', 'Proper foodie', 'Try 7 different foods', s => n(s.eaten) >= 7),
  ach('durian', 'King of fruits', 'Eat a durian in durian season', s => !!s.eaten.durian),
  ach('rain', 'Rain or shine', 'Finish a job on a rainy day', s => s.stats.rainJobs >= 1),
  ach('wheels', 'On two wheels', 'Buy a bicycle or a motorbike', s => s.vehicles.some(v => ['bicycle', 'scooter'].includes(v))),
  ach('sports', 'Vroom', 'Buy the sports car', s => s.vehicles.includes('sports')),
  ach('garage', 'Traffic jam', 'Own every vehicle', s => s.vehicles.length >= n(vehicles)),
  ach('home', 'My own front door', 'Buy your first house', s => s.homes.length >= 2),
  ach('bungalow', 'Made it', 'Buy the bungalow', s => s.homes.includes('bungalow')),
  ach('cat', 'Best friend', 'Adopt Oyen the cat', s => s.things.includes('cat')),
  ach('cosy', 'Cosy room', 'Own 6 things for your room', s => s.things.filter(t => things[t]?.where === 'room').length >= 6),
  ach('town', 'Good neighbour', 'Buy all three gifts for the town', s => ['trees', 'lights', 'mural'].every(t => s.things.includes(t))),
  ach('rich', 'Five figures', 'Earn RM10,000 in total', s => s.stats.earned >= 10000),
  ach('senior', 'Big desk', 'Get promoted to Senior', s => s.rank >= 3),
  ach('legend', 'Village legend', 'Reach the highest rank', s => s.rank >= 5),
  ach('daily3', 'Regular', 'Reach a daily streak of 3', s => s.stats.bestStreak >= 3),
  ach('daily7', 'Part of the furniture', 'Reach a daily streak of 7', s => s.stats.bestStreak >= 7),
];
export const achievementGift = 25;
