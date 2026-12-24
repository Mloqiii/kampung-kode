// Everything that can be bought, eaten, reached or happen. Prices are in ringgit.
export const tiers = {
  1: { name: 'Beginner', pay: 60, xp: 10, energy: 8 },
  2: { name: 'Junior', pay: 140, xp: 20, energy: 12 },
  3: { name: 'Skilled', pay: 300, xp: 35, energy: 16 },
  4: { name: 'Expert', pay: 550, xp: 50, energy: 22 },
};

export const ranks = [ // `each` is how many jobs you need in each of `skills` (4) skills, and you choose which
  { name: 'Intern', xp: 0, each: 0 },
  { name: 'Junior', xp: 50, each: 1 },
  { name: 'Executive', xp: 180, each: 2 },
  { name: 'Senior', xp: 420, each: 4 },
  { name: 'Team lead', xp: 800, each: 7 },
  { name: 'Village legend', xp: 1250, each: 10 },
  { name: 'District star', xp: 1700, each: 10, skills: 5 },
  { name: 'National treasure', xp: 2200, each: 10, skills: 7 },
];

export const homes = {
  room: { name: 'Rented room', price: 0, about: 'Small, but the wifi is good.', sleep: 80 },
  kampung: { name: 'Kampung house', price: 1500, about: 'Wooden house on stilts. Sleep fills your energy to 100.', sleep: 100 },
  terrace: { name: 'Terrace house', price: 5500, about: 'Two floors and a gate. Sleep fills your energy to 115.', sleep: 115 },
  treehouse: { name: 'Tree house', price: 3000, about: 'The dream of every ten-year-old. Sleep fills your energy to 110.', sleep: 110 },
  bungalow: { name: 'Bungalow', price: 14000, about: 'Big garden, bigger smile. Sleep fills your energy to 130.', sleep: 130 },
  castle: { name: 'Castle', price: 30000, about: 'Towers, flags and a very long phone bill. Sleep fills your energy to 150.', sleep: 150 },
};

export const vehicles = {
  walk: { name: 'On foot', price: 0, speed: 1, about: 'Free exercise.' },
  bicycle: { name: 'Bicycle', price: 150, speed: 1.4, about: 'Quicker than walking, and good for you.' },
  beca: { name: 'Flower beca', price: 400, speed: 1.6, about: 'A trishaw covered in flowers. Everybody waves.' },
  scooter: { name: 'Kapcai motorbike', price: 700, speed: 1.9, about: 'The true king of the road.' },
  hatchback: { name: 'Little hatchback', price: 3200, speed: 2.3, about: 'Fits five friends and one durian.' },
  pickup: { name: 'Pickup truck', price: 6500, speed: 2.5, about: 'Can carry everybody\'s furniture.' },
  van: { name: 'Camper van', price: 9000, speed: 2.7, about: 'Your second home, with worse wifi.' },
  sports: { name: 'Sports car', price: 15000, speed: 3.1, about: 'Loud. Yellow. Yours.' },
  ufo: { name: 'Flying saucer', price: 25000, speed: 4, about: 'Uncle Lim will not say where he found it.' },
};

export const foods = {
  teh: { name: 'Teh tarik', price: 2, energy: 6, fed: 1 },
  roti: { name: 'Roti canai', price: 3, energy: 12, fed: 1 },
  nasi: { name: 'Nasi lemak', price: 6, energy: 22, fed: 2 },
  cendol: { name: 'Cendol', price: 5, energy: 16, fed: 1 },
  mee: { name: 'Mee goreng', price: 8, energy: 28, fed: 2 },
  satay: { name: 'Satay set', price: 14, energy: 42, fed: 3 },
  kandar: { name: 'Nasi kandar', price: 18, energy: 55, fed: 3 },
  kuih: { name: 'Kuih lapis', price: 3, energy: 10, fed: 1 },
  milo: { name: 'Milo dinosaur', price: 5, energy: 17, fed: 1 },
  kacang: { name: 'Ais kacang', price: 6, energy: 20, fed: 1 },
  rojak: { name: 'Rojak', price: 7, energy: 24, fed: 2 },
  laksa: { name: 'Assam laksa', price: 9, energy: 31, fed: 2 },
  kuey: { name: 'Char kuey teow', price: 11, energy: 36, fed: 2 },
  burger: { name: 'Street burger', price: 12, energy: 38, fed: 3 },
  steamboat: { name: 'Steamboat for one', price: 26, energy: 75, fed: 4 },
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
  cat: { name: 'Oyen the cat', price: 300, where: 'pet', about: 'An orange cat that follows you everywhere.' },
  chicken: { name: 'Ayam the chicken', price: 120, where: 'pet', about: 'Thinks she is the boss of you.' },
  rabbit: { name: 'Gebu the rabbit', price: 220, where: 'pet', about: 'Soft, white and always hungry.' },
  turtle: { name: 'Kura the turtle', price: 380, where: 'pet', about: 'Somehow keeps up with your car.' },
  bird: { name: 'Tiong the mynah', price: 520, where: 'pet', about: 'Flies above you and repeats bad words.' },
  goat: { name: 'Mbek the goat', price: 750, where: 'pet', about: 'Ate your homework. Really.' },
  umbrella: { name: 'Red umbrella', price: 35, where: 'street', about: 'You carry it when it rains.' },
  rod: { name: 'Better fishing rod', price: 350, where: 'gear', about: 'Rare fish bite more often.', perk: { rod: 1 } },
  plots: { name: 'Bigger garden', price: 400, where: 'gear', about: 'Four more places to plant.', perk: { plots: 4 } },
  bag: { name: 'Lucky coin', price: 900, where: 'gear', about: 'One more ticket from every job.', perk: { tickets: 1 } },
  rug: { name: 'Woven rug', price: 80, where: 'living', about: 'Ties the room together.' },
  fairy: { name: 'Fairy lights', price: 90, where: 'living', about: 'Little lights that blink all evening.' },
  painting: { name: 'Painting of the sea', price: 160, where: 'living', about: 'You can almost hear the waves.' },
  clock: { name: 'Cuckoo clock', price: 210, where: 'living', about: 'Wrong twice a day, and loud about it.' },
  guitar: { name: 'Guitar', price: 280, where: 'living', about: 'You know three chords. That is enough.' },
  radio: { name: 'Old radio', price: 320, where: 'living', about: 'Choose which song plays, from your profile.' },
  beanbag: { name: 'Bean bag', price: 350, where: 'living', about: 'Easy to sit in. Hard to leave.' },
  tank: { name: 'Fish tank', price: 700, where: 'living', about: 'Shows the kinds of fish you have caught.' },
  cabinet: { name: 'Trophy shelf', price: 850, where: 'living', about: 'Gets a new cup for every 10 achievements.' },
  machine: { name: 'Arcade machine', price: 1800, where: 'living', about: 'Arcade prizes are 25% bigger.', perk: { prize: 0.25 } },
  telescope: { name: 'Telescope', price: 1100, where: 'living', about: 'For looking at the stars, not the neighbours.' },
  trees: { name: 'Flower trees', price: 500, where: 'town', about: 'Plant them along the street for everyone.' },
  lights: { name: 'Street lanterns', price: 800, where: 'town', about: 'The whole street glows at night.' },
  mural: { name: 'Wall mural', price: 1500, where: 'town', about: 'A local artist paints the office wall.' },
  flags: { name: 'Party flags', price: 300, where: 'town', about: 'Every day looks like a holiday.' },
  swing: { name: 'Playground', price: 1200, where: 'town', about: 'Swings for the children, and for you at night.' },
  fountain: { name: 'Fountain', price: 2500, where: 'town', about: 'Water that dances beside the garden.' },
  balloon: { name: 'Hot-air balloon', price: 4000, where: 'town', about: 'It floats over the town with your name on the bill.' },
};

export const hats = {
  none: { name: 'No hat', price: 0 }, cap: { name: 'Red cap', price: 45 }, glasses: { name: 'Clever glasses', price: 60 }, party: { name: 'Party hat', price: 75 }, chef: { name: 'Chef hat', price: 110 },
  pirate: { name: 'Pirate hat', price: 240 }, space: { name: 'Space helmet', price: 900 }, crown: { name: 'Golden crown', price: 5000 },
  straw: { name: 'Straw hat', price: 0, from: 'arun' }, headset: { name: 'Gamer headset', price: 0, from: 'adam' }, flower: { name: 'Hibiscus flower', price: 0, from: 'mei' },
};
export const outfits = {
  plain: { name: 'Plain shirt', price: 0 }, stripes: { name: 'Striped shirt', price: 50 }, football: { name: 'Football kit', price: 95 }, batik: { name: 'Batik shirt', price: 160 }, hoodie: { name: 'Coder hoodie', price: 220 }, suit: { name: 'Sharp suit', price: 650 }, gold: { name: 'Gold jacket', price: 3500 },
};

// The garden. `grow` counts finished jobs, so plants grow because you work, not because you wait.
export const crops = {
  kangkung: { name: 'Kangkung', price: 6, grow: 1, sell: 12 }, cili: { name: 'Chilli', price: 12, grow: 2, sell: 26 }, jagung: { name: 'Corn', price: 20, grow: 3, sell: 46 },
  nanas: { name: 'Pineapple', price: 35, grow: 4, sell: 80 }, tembikai: { name: 'Watermelon', price: 60, grow: 6, sell: 150 }, rafflesia: { name: 'Rafflesia', price: 150, grow: 10, sell: 400 },
};
export const fish = { // `rare` is 0 common to 4 legendary
  boot: { name: 'Old boot', sell: 1, rare: 0 }, keli: { name: 'Catfish', sell: 9, rare: 0 }, tilapia: { name: 'Tilapia', sell: 11, rare: 0 }, puyu: { name: 'Climbing perch', sell: 14, rare: 0 },
  patin: { name: 'Patin', sell: 22, rare: 1 }, siakap: { name: 'Sea bass', sell: 28, rare: 1 }, udang: { name: 'River prawn', sell: 36, rare: 1 },
  toman: { name: 'Snakehead', sell: 60, rare: 2 }, kelah: { name: 'Mahseer', sell: 90, rare: 2 }, arowana: { name: 'Arowana', sell: 190, rare: 3 }, naga: { name: 'Baby lake dragon', sell: 600, rare: 4 },
};
export const items = { ...fish, ...crops };
export const rarity = ['Common', 'Uncommon', 'Rare', 'Very rare', 'Legendary'];

// Arcade games. The prize is `rate` ringgit a point, up to `max`. `rival` is the local record.
export const games = {
  bugs: { name: 'Bug squash', about: 'One line in each program is wrong. Tap it before time runs out.', rate: 4, max: 48, rival: 9, who: 'Kavitha', unit: 'bugs' },
  memory: { name: 'Command pairs', about: 'Turn over two cards. Match each command with what it does.', rate: 0.5, max: 45, rival: 70, who: 'Aisyah', unit: 'points' },
  type: { name: 'Fast fingers', about: 'Type real code as fast as you can. 45 seconds.', rate: 0.25, max: 50, rival: 150, who: 'Wei Jie', unit: 'letters' },
  snake: { name: 'Python snake', about: 'Eat the kuih. Do not bite yourself.', rate: 2, max: 45, rival: 18, who: 'Adam', unit: 'kuih' },
  durian: { name: 'Durian rain', about: 'Catch the fruit in your basket and dodge the bombs.', rate: 1, max: 45, rival: 35, who: 'Jonah', unit: 'points' },
};

// People you can make friends with. They walk between `from` and `to`. Points for a heart are in `hearts`.
export const hearts = [5, 14, 28];
export const friends = {
  mat: { name: 'Pak Mat', look: { skin: 1, hair: 3, shirt: 2 }, from: 205, to: 262, likes: ['kelah', 'siakap', 'toman'], likesText: 'big fish', lines: ['Fed workers earn 10% more. Eat first!', 'I drove a lorry for thirty years. Now I drive my wife crazy.', 'The lake is best when you are patient. Wait for the splash.'],
    story: ['You know, I never finished school. You make me want to learn.', 'I printed my first line of code today. Hello, Mat!', 'My grandson says I am a hacker now. That is your fault, my friend.'] },
  kavitha: { name: 'Kavitha', look: { skin: 2, hair: 1, shirt: 5 }, from: 380, to: 428, likes: ['cili', 'jagung', 'udang'], likesText: 'chilli, corn and prawns', lines: ['The job of the day pays double.', 'I test software. I break things for a living.', 'Read the error message slowly. It is trying to help.'],
    story: ['My first bug took down a bakery for a day. We all start somewhere.', 'I keep a notebook of my best mistakes. You are in it. In a nice way!', 'They offered me a job in Singapore. I said no. Who would play Bug squash with you?'] },
  weijie: { name: 'Wei Jie', look: { skin: 0, hair: 0, shirt: 4 }, from: 560, to: 598, likes: ['tembikai', 'nanas'], likesText: 'sweet fruit', lines: ['You need jobs in four skills to be promoted. You choose which four.', 'I type fast because my mother texts fast.', 'Small steps. One command at a time.'],
    story: ['I failed my first interview. I forgot what a JOIN was!', 'I passed the second one. They asked about JOINs again.', 'I am building an app for the kopitiam. Your name is in the credits.'] },
  jonah: { name: 'Jonah', look: { skin: 3, hair: 4, shirt: 3 }, from: 725, to: 755, likes: ['nanas', 'keli', 'patin'], likesText: 'pineapple and river fish', lines: ['Stuck? Your first hint is always free.', 'I came from Sarawak for the weather. Then it rained.', 'Catch the durian, not the bomb. Life advice.'],
    story: ['I miss my longhouse sometimes. This town helps.', 'I taught the children a Sarawak dance. Oyen joined in.', 'My family is visiting next month. I told them about you first.'] },
  aisyah: { name: 'Aisyah', look: { skin: 1, hair: 2, shirt: 0 }, from: 900, to: 932, likes: ['kangkung', 'tilapia', 'cili'], likesText: 'things to cook for dinner', lines: ['Something new happens every game day. Go to sleep and see.', 'I remember commands with little songs.', 'Commit often. Sleep well.'],
    story: ['I am writing a book about our town. It is mostly about food.', 'Chapter four has a brave coder in it. No reason.', 'The book is finished! The first page says: for my friend.'] },
  arun: { name: 'Arun', look: { skin: 2, hair: 0, shirt: 1 }, from: 1350, to: 1405, likes: ['rafflesia', 'jagung', 'tembikai'], likesText: 'rare plants', lines: ['Plants grow each time you finish a job.', 'I read the example twice. Then it made sense.', 'Rafflesia smells like old socks. I love it.'],
    story: ['My grandmother planted the first tree on this street.', 'I counted the plants with a loop. It took one second!', 'Take my straw hat. A real gardener should wear it.'] },
  mei: { name: 'Mei', look: { skin: 0, hair: 1, shirt: 1 }, from: 1032, to: 1068, likes: ['arowana', 'rafflesia', 'udang'], likesText: 'beautiful things', lines: ['A good hat fixes a bad day.', 'My website sells hats to people in Norway. Norway!', 'Colours are just numbers. Good numbers.'],
    story: ['This was my mother’s shop. The sign is older than me.', 'I made my own website after watching you work.', 'I grew this hibiscus. It looks better on you.'] },
  adam: { name: 'Adam', look: { skin: 1, hair: 4, shirt: 2 }, from: 1180, to: 1226, likes: ['boot', 'naga', 'jagung'], likesText: 'weird things. Really weird things', lines: ['Finish jobs to get tickets for the arcade.', 'My snake record is 18. Nobody can beat it.', 'One day I will make my own game. In Lua!'],
    story: ['Everyone says games are a waste of time. You did not.', 'I made a game! A boot chases a cat. It is very bad and I love it.', 'I won a game contest! Here, take my lucky headset.'] },
  din: { name: 'Pak Din', look: { skin: 2, hair: 3, shirt: 0 }, from: 1550, to: 1592, likes: ['kangkung', 'nanas', 'naga'], likesText: 'vegetables. He is tired of fish', lines: ['Press when the float goes down. Not before!', 'There is a dragon in this lake. A small one.', 'Stop the marker in the green part for a better fish.'],
    story: ['I have fished here for fifty years. I only talk to people I like.', 'My wife loved this lake. You would have made her laugh.', 'I saw the dragon again last night. It waved. I think it knows you.'] },
};

// Small goals on the town board. `of` reads a number that only goes up.
export const quests = {
  jobs: { text: 'Finish 3 jobs', n: 3, pay: 60, of: s => s.stats.jobs }, eat: { text: 'Eat 2 meals', n: 2, pay: 25, of: s => sum(s.eaten) }, fish: { text: 'Catch 2 fish', n: 2, pay: 40, of: s => sum(s.caught) }, harvest: { text: 'Harvest 2 plants', n: 2, pay: 45, of: s => sum(s.grown) },
  play: { text: 'Win prizes at 2 arcade games', n: 2, pay: 40, of: s => s.stats.plays }, chat: { text: 'Talk to 3 friends', n: 3, pay: 35, of: s => s.stats.chats }, gift: { text: 'Give a friend a gift', n: 1, pay: 40, of: s => s.stats.gifts }, daily: { text: 'Finish the job of the day', n: 1, pay: 70, of: s => s.stats.daily },
  earn: { text: 'Earn RM300', n: 300, pay: 60, of: s => s.stats.earned }, sell: { text: 'Sell things from your bag for RM60', n: 60, pay: 40, of: s => s.stats.sold }, hard: { text: 'Finish a Junior job or harder', n: 1, pay: 60, of: s => s.stats.harder },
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
  js: { weight: 7, name: 'Every website is broken', text: 'JavaScript jobs pay 50% more today.', skill: 'js' },
  web: { weight: 7, name: 'Makeover day', text: 'HTML and CSS jobs pay 50% more today.', skill: 'web' },
  lua: { weight: 7, name: 'Game jam', text: 'Lua jobs pay 50% more today.', skill: 'lua' },
  fair: { weight: 9, name: 'Fun fair', text: 'Arcade prizes are doubled today.', prize: 2 },
  buyers: { weight: 8, name: 'Buyers from KL', text: 'Fish and plants sell for 50% more today.', sell: 1.5 },
  festival: { weight: 8, name: 'Festival of lights', text: 'Talking and gifts count double with friends. Look at the sky at night.', heart: 2 },
  durian: { weight: 5, name: 'Durian season', text: 'Rare! Durian is at the kopitiam, today only.' },
  rainbow: { weight: 3, name: 'Double rainbow', text: 'Very rare! Every job pays 50% more today.', skill: 'all' },
};

const n = o => Object.keys(o).length;
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
const pals = (s, level) => Object.values(s.friends).filter(p => p >= hearts[level - 1]).length;
const pets = s => s.things.filter(t => things[t]?.where === 'pet').length;
const doneIn = (s, skill) => Object.keys(s.done).filter(id => id.startsWith({ sql: 'sql-', git: 'git-', linux: 'lin-', python: 'py-', js: 'js-', web: 'web-', lua: 'lua-' }[skill])).length;
let group;
const ach = (id, name, text, test, secret) => ({ id, name, text, test, group, secret });
const part = name => { group = name; return []; };
export const achievements = [
  ...part('Working'),
  ach('first', 'First salary', 'Finish your first job', s => n(s.done) >= 1),
  ach('solo', 'All by myself', 'Finish 10 jobs without a hint', s => s.stats.noHint >= 10),
  ach('ask', 'Good question', 'Use a hint. Asking is how you learn', s => s.stats.hints >= 1),
  ach('retry', 'Never give up', 'Finish a job after 5 or more tries', s => s.stats.comeback >= 1),
  ach('busy', 'Busy bee', 'Finish 5 jobs in one game day', s => s.stats.bestDay >= 5),
  ach('expert', 'Not a beginner now', 'Finish an Expert job', s => s.stats.expert >= 1),
  ach('practice', 'Practice makes perfect', 'Do 10 practice jobs', s => s.stats.practice >= 10),
  ach('daily3', 'Regular', 'Reach a daily streak of 3', s => s.stats.bestStreak >= 3),
  ach('daily7', 'Part of the furniture', 'Reach a daily streak of 7', s => s.stats.bestStreak >= 7),
  ach('rich', 'Five figures', 'Earn RM10,000 in total', s => s.stats.earned >= 10000),
  ach('senior', 'Big desk', 'Get promoted to Senior', s => s.rank >= 3),
  ach('legend', 'Village legend', 'Reach the highest rank', s => s.rank >= 5),
  ach('jobs25', 'Hard worker', 'Finish 25 jobs, practice included', s => s.stats.jobs >= 25),
  ach('jobs100', 'Unstoppable', 'Finish 100 jobs, practice included', s => s.stats.jobs >= 100),
  ach('hot5', 'On fire', 'Reach a hot streak of 5 jobs', s => s.stats.bestCombo >= 5),
  ach('hot12', 'Too hot to touch', 'Reach a hot streak of 12 jobs', s => s.stats.bestCombo >= 12),
  ach('daily14', 'Two whole weeks', 'Reach a daily streak of 14', s => s.stats.bestStreak >= 14),
  ach('rich50', 'Serious money', 'Earn RM50,000 in total', s => s.stats.earned >= 50000),
  ach('star', 'District star', 'Reach the District star rank', s => s.rank >= 6),
  ach('treasure', 'National treasure', 'Reach the very top rank', s => s.rank >= 7),
  ach('quest5', 'Helping hand', 'Finish 5 goals from the town board', s => s.stats.quests >= 5),
  ach('quest30', 'The town runs on you', 'Finish 30 goals from the town board', s => s.stats.quests >= 30),
  ...part('Languages'),
  ach('allround', 'Bit of everything', 'Finish a SQL, Git, Linux and Python job', s => ['sql', 'git', 'linux', 'python'].every(k => doneIn(s, k))),
  ach('sql', 'Query queen or king', 'Finish every SQL job', s => doneIn(s, 'sql') >= 12),
  ach('git', 'Never lost a file', 'Finish every Git job', s => doneIn(s, 'git') >= 12),
  ach('linux', 'Terminal velocity', 'Finish every Linux job', s => doneIn(s, 'linux') >= 12),
  ach('python', 'Snake charmer', 'Finish every Python job', s => doneIn(s, 'python') >= 12),
  ach('all', 'Kampung hero', 'Finish 48 different jobs', s => n(s.done) >= 48),
  ach('js', 'Async and awake', 'Finish every JavaScript job', s => doneIn(s, 'js') >= 12),
  ach('web', 'Pixel perfect', 'Finish every HTML and CSS job', s => doneIn(s, 'web') >= 12),
  ach('lua', 'Over the moon', 'Finish every Lua job', s => doneIn(s, 'lua') >= 12),
  ach('seven', 'Speaks seven languages', 'Finish a job in all seven skills', s => ['sql', 'git', 'linux', 'python', 'js', 'web', 'lua'].every(k => doneIn(s, k))),
  ach('half', 'Halfway there', 'Finish 42 different jobs', s => n(s.done) >= 42),
  ach('everything', 'There is nothing left to teach you', 'Finish all 84 jobs', s => n(s.done) >= 84),
  ...part('Food and home'),
  ach('eat', 'Jom makan', 'Eat at the kopitiam', s => n(s.eaten) >= 1),
  ach('foodie', 'Proper foodie', 'Try 7 different foods', s => n(s.eaten) >= 7),
  ach('durian', 'King of fruits', 'Eat a durian in durian season', s => !!s.eaten.durian),
  ach('home', 'My own front door', 'Buy your first house', s => s.homes.length >= 2),
  ach('bungalow', 'Made it', 'Buy the bungalow', s => s.homes.includes('bungalow')),
  ach('cosy', 'Cosy room', 'Own 6 things for your room', s => s.things.filter(t => things[t]?.where === 'room').length >= 6),
  ach('menu', 'One of everything', 'Try every food on the menu', s => n(s.eaten) >= n(foods)),
  ach('meals50', 'Mak Cik knows your order', 'Eat 50 meals', s => sum(s.eaten) >= 50),
  ach('tree', 'Up in the leaves', 'Buy the tree house', s => s.homes.includes('treehouse')),
  ach('castle', 'King or queen of the kampung', 'Buy the castle', s => s.homes.includes('castle')),
  ach('living', 'Come in, sit down', 'Own 6 things for your living room', s => s.things.filter(t => things[t]?.where === 'living').length >= 6),
  ach('fullhouse', 'No space left', 'Own everything for both rooms', s => Object.keys(things).filter(t => ['room', 'living'].includes(things[t].where)).every(t => s.things.includes(t))),
  ...part('Out and about'),
  ach('rain', 'Rain or shine', 'Finish a job on a rainy day', s => s.stats.rainJobs >= 1),
  ach('wheels', 'On two wheels', 'Buy a bicycle or a motorbike', s => s.vehicles.some(v => ['bicycle', 'scooter'].includes(v))),
  ach('sports', 'Vroom', 'Buy the sports car', s => s.vehicles.includes('sports')),
  ach('garage', 'Traffic jam', 'Own every vehicle', s => s.vehicles.length >= n(vehicles)),
  ach('cat', 'Best friend', 'Adopt Oyen the cat', s => s.things.includes('cat')),
  ach('town', 'Good neighbour', 'Buy the flower trees, lanterns and mural', s => ['trees', 'lights', 'mural'].every(t => s.things.includes(t))),
  ach('ufo', 'We come in peace', 'Buy the flying saucer', s => s.vehicles.includes('ufo')),
  ach('pets3', 'Small zoo', 'Have 3 pets', s => pets(s) >= 3),
  ach('pets6', 'Everybody follows you', 'Have all 6 pets', s => pets(s) >= 6),
  ach('pat', 'Good boy, good girl', 'Pat your pets 10 times', s => s.stats.pats >= 10),
  ach('gifts7', 'Mayor in all but name', 'Buy all seven gifts for the town', s => Object.keys(things).filter(t => things[t].where === 'town').every(t => s.things.includes(t))),
  ach('hat', 'Hats on', 'Buy or earn a hat', s => s.hats.length >= 2),
  ach('style', 'Fashion week', 'Own 5 hats and 4 outfits', s => s.hats.length >= 6 && s.outfits.length >= 5),
  ach('day30', 'Settled in', 'Reach day 30', s => s.day >= 30),
  ...part('Garden and lake'),
  ach('grow1', 'Green fingers', 'Harvest your first plant', s => sum(s.grown) >= 1),
  ach('grow25', 'Farmers market', 'Harvest 25 plants', s => sum(s.grown) >= 25),
  ach('growall', 'Whole garden', 'Grow every kind of plant', s => n(s.grown) >= n(crops)),
  ach('fish1', 'First catch', 'Catch something in the lake', s => sum(s.caught) >= 1),
  ach('fish30', 'Hooked', 'Catch 30 things in the lake', s => sum(s.caught) >= 30),
  ach('fishall', 'Lake expert', 'Catch every kind of fish', s => n(s.caught) >= n(fish)),
  ach('boot', 'It fits!', 'Catch an old boot', s => !!s.caught.boot, true),
  ach('dragon', 'The legend is real', 'Meet the dragon in the lake', s => !!s.caught.naga, true),
  ach('sold1000', 'Market boss', 'Sell RM1,000 from your bag', s => s.stats.sold >= 1000),
  ...part('Fun and friends'),
  ach('play1', 'Insert coin', 'Win a prize at the arcade', s => s.stats.plays >= 1),
  ach('play30', 'Regular customer', 'Win 30 arcade prizes', s => s.stats.plays >= 30),
  ach('allgames', 'Tried them all', 'Win a prize in all five games', s => n(s.best) >= n(games)),
  ach('rival', 'New high score', 'Beat a local record at the arcade', s => Object.entries(s.best).some(([g, x]) => x > games[g].rival)),
  ach('champion', 'Arcade champion', 'Beat all five local records', s => Object.entries(games).every(([g, x]) => s.best[g] > x.rival)),
  ach('friend1', 'Nice to meet you', 'Get one heart with someone', s => pals(s, 1) >= 1),
  ach('best1', 'Best friends', 'Get three hearts with someone', s => pals(s, 3) >= 1),
  ach('allfriends', 'Everybody knows your name', 'Get one heart with everyone', s => pals(s, 1) >= n(friends)),
  ach('allbest', 'One big family', 'Get three hearts with everyone', s => pals(s, 3) >= n(friends)),
  ach('gifts20', 'So generous', 'Give 20 gifts', s => s.stats.gifts >= 20),
];
export const achievementGift = 25;
