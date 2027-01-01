// The case of the missing wau: eight jobs in a fixed order. Each one gives a clue, and the clues lead to one person.
import { commits, R, save } from './git.js';
import { data, lines } from './linux.js';

const schema = `CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT, work TEXT, club TEXT);
CREATE TABLE visits (person_id INTEGER, place TEXT, time TEXT);
CREATE TABLE sales (person_id INTEGER, item TEXT, colour TEXT);
CREATE TABLE trips (person_id INTEGER, place TEXT, day TEXT);
`;
const fill = d => schema + Object.entries(d).map(([t, rows]) => `INSERT INTO ${t} VALUES ${rows.map(r => `(${r.map(v => typeof v === 'string' ? `'${v}'` : v).join(',')})`).join(',')};\n`).join('');
const night = {
  people: [[1, 'Hakim', 'Kite apprentice', 'yes'], [2, 'Encik Bakar', 'Hotel owner', 'no'], [3, 'Cik Suria', 'Collector', 'no'], [4, 'Pak Seman', 'Boatman', 'yes'], [5, 'Nora', 'Photographer', 'no'], [6, 'Jamil', 'Kite maker', 'yes'], [7, 'Tok Wan', 'Kite master', 'yes'], [8, 'Lela', 'Dancer', 'yes']],
  visits: [[7, 'Balai Raya', '19:30'], [8, 'Balai Raya', '20:15'], [5, 'Kopitiam', '20:40'], [2, 'Balai Raya', '21:10'], [3, 'Balai Raya', '21:20'], [7, 'Kopitiam', '21:25'], [5, 'Balai Raya', '21:30'], [1, 'Balai Raya', '21:40'], [8, 'Kopitiam', '21:50'], [4, 'Balai Raya', '21:55'], [6, 'Balai Raya', '22:05']],
  sales: [[1, 'raincoat', 'blue'], [2, 'raincoat', 'yellow'], [3, 'raincoat', 'blue'], [4, 'rope', 'blue'], [5, 'umbrella', 'black'], [6, 'raincoat', 'blue'], [8, 'raincoat', 'blue'], [7, 'glue', 'white'], [5, 'raincoat', 'red']],
  trips: [[1, 'Jetty', 'Friday'], [1, 'Jetty', 'Saturday'], [1, 'Jetty', 'Sunday'], [4, 'Jetty', 'Friday'], [4, 'Jetty', 'Sunday'], [3, 'Jetty', 'Saturday'], [8, 'Jetty', 'Saturday'], [6, 'Market', 'Friday'], [2, 'Market', 'Saturday'], [6, 'Market', 'Sunday']],
};
const other = { // the same kind of night in another town, so a typed-in name does not pass
  people: [[1, 'Aina', 'Cook', 'yes'], [2, 'Ravi', 'Tailor', 'yes'], [3, 'Chong', 'Farmer', 'no'], [4, 'Siew', 'Painter', 'yes'], [5, 'Musa', 'Driver', 'yes'], [6, 'Devi', 'Singer', 'yes']],
  visits: [[1, 'Balai Raya', '21:00'], [2, 'Balai Raya', '21:45'], [3, 'Balai Raya', '22:10'], [4, 'Balai Raya', '20:59'], [5, 'Balai Raya', '21:15'], [6, 'Balai Raya', '23:05'], [4, 'Kopitiam', '21:30']],
  sales: [[2, 'raincoat', 'blue'], [3, 'raincoat', 'blue'], [4, 'raincoat', 'blue'], [5, 'raincoat', 'green'], [1, 'umbrella', 'blue'], [6, 'raincoat', 'blue']],
  trips: [[2, 'Jetty', 'Friday'], [2, 'Jetty', 'Sunday'], [3, 'Jetty', 'Friday'], [4, 'Jetty', 'Friday'], [5, 'Jetty', 'Friday'], [5, 'Jetty', 'Saturday'], [5, 'Jetty', 'Sunday'], [1, 'Jetty', 'Sunday'], [6, 'Market', 'Friday']],
};
const sql = { skill: 'sql', sets: [fill(night), fill(other)], tables: [['people', 'id, name, work, club'], ['visits', 'person_id, place, time'], ['sales', 'person_id, item, colour'], ['trips', 'person_id, place, day']] };
const keys = ['21:15 hall key, returned', '22:31 boat house key, taken by a member of the kite club'].join('\n') + '\n';
const cams = {
  'cctv/front-door.log': '21:10 man in a suit, talking on his phone\n21:20 woman with a big handbag\n21:40 young man, empty hands\n22:05 man with a paper kite\n',
  'cctv/back-door.log': '20:02 a cat\n22:18 one person in a blue raincoat with a very long bag\n22:19 the cat again\n',
  'cctv/street.log': '21:58 three children with lanterns\n22:20 blue raincoat on a motorbike, going to the river\n22:41 empty street\n',
};

export const suspects = { // `clear` is the chapter that proves that it was somebody else
  hakim: { name: 'Hakim', about: 'Learns to make kites from his grandfather, Tok Wan' },
  bakar: { name: 'Encik Bakar', about: 'Owns the hotel. Wanted to buy the wau', clear: 3, why: 'Encik Bakar only bought a yellow raincoat. It was not him.' },
  suria: { name: 'Cik Suria', about: 'Collects old and expensive things', clear: 8, why: 'Cik Suria is not in the kite club, so she could not take the key. It was not her.' },
  seman: { name: 'Pak Seman', about: 'Drives the boat on the river', clear: 3, why: 'Pak Seman never bought a raincoat. He likes the rain. It was not him.' },
  nora: { name: 'Nora', about: 'Takes photos for the newspaper', clear: 3, why: 'Nora bought a red raincoat, not a blue one. It was not her.' },
  jamil: { name: 'Jamil', about: 'Makes kites too, and always comes second', clear: 5, why: 'Jamil never went to the jetty. He was at the market. It was not him.' },
};
export const THIEF = 'hakim';
export const opening = 'The giant wau bulan of Tok Wan is gone! It was in the Balai Raya, our town hall, ready for the kite festival. Somebody took it after nine at night. I have computers full of clues, but I cannot read them. You can.';
export const ending = ['You find Hakim in the boat house, with glue on his hands. The giant wau is beside him, almost whole again.', '“I wanted to clean it, and I broke the wing,” he says. “I was so ashamed. I only wanted to mend it before grandfather saw.”', 'Tok Wan looks at the wing for a long time. Then he laughs. “Every wau breaks once. Now you know how to mend one, and that makes you a kite maker.”', 'On Sunday the wau flies over the whole town. Inspector Maya gives you her old hat.'];

const maya = 'Inspector Maya';
export const mystery = [
  { ...sql, tier: 1, title: 'Who was in the hall?', client: maya, ordered: true,
    brief: 'The wau was still there at nine. Show the name and time of everybody who came into the Balai Raya at 21:00 or later, earliest first.',
    learn: 'visits has only the number of a person. JOIN finds the name that belongs to it. Times such as 21:05 are text here, but you can still compare them with >=.', example: "SELECT p.name, s.item\nFROM people p\nJOIN sales s ON s.person_id = p.id\nWHERE s.colour = 'white';",
    hints: ['Join people and visits: person_id belongs to id.', 'You need two tests: the place, AND the time.', "SELECT p.name, v.time FROM people p JOIN visits v ON v.person_id = p.id WHERE v.place = '____' AND v.time >= '____' ORDER BY ____;"],
    solution: "SELECT p.name, v.time FROM people p JOIN visits v ON v.person_id = p.id WHERE v.place = 'Balai Raya' AND v.time >= '21:00' ORDER BY v.time;",
    clue: 'Six people came into the hall after nine: Encik Bakar, Cik Suria, Nora, Hakim, Pak Seman and Jamil. They are our suspects.' },
  { skill: 'linux', tier: 1, title: 'The cameras saw something', client: maya,
    brief: 'There are three cameras, each with its own .log file in the folder cctv. A witness remembers a raincoat. Save every line with the word raincoat, from all cameras, in evidence.txt.',
    learn: 'grep finds lines with a word. A star stands for any name, so *.log means every log file. > saves what you see into a file.', example: 'ls cctv\ngrep cat cctv/*.log\ngrep cat cctv/*.log > cats.txt',
    machine: { files: { ...cams, 'note.txt': 'The guard was asleep from ten to eleven. Sorry, boss.\n' } },
    goals: [['evidence.txt has both lines about a raincoat', m => ['22:18', '22:20'].every(t => lines(data(m, 'evidence.txt')).some(l => l.includes(t)))], ['It has no other lines', m => lines(data(m, 'evidence.txt')).length === 2]],
    hints: ['First look with grep, without saving anything.', 'The word is raincoat, and the files are cctv/*.log.', 'grep ____ cctv/*.log > ____'],
    solution: ['grep raincoat cctv/*.log > evidence.txt'],
    clue: 'At 22:18 somebody in a BLUE RAINCOAT left through the back door with a very long bag, and rode to the river on a motorbike.' },
  { ...sql, tier: 2, title: 'Three blue raincoats', client: maya,
    brief: 'The shop keeps a list of what it sells. Show the names of everybody who bought a blue raincoat.',
    learn: 'Use AND when both tests must be true. A blue rope is not a raincoat, and a red raincoat is not blue.', example: "SELECT p.name\nFROM people p\nJOIN trips t ON t.person_id = p.id\nWHERE t.place = 'Market' AND t.day = 'Friday';",
    hints: ['Join people and sales.', 'Test the item and the colour.', "WHERE s.item = '____' AND s.colour = '____'"],
    solution: "SELECT p.name FROM people p JOIN sales s ON s.person_id = p.id WHERE s.item = 'raincoat' AND s.colour = 'blue';",
    clue: 'Hakim, Cik Suria, Jamil and Lela bought a blue raincoat. But Lela left the hall before nine. Encik Bakar, Pak Seman and Nora are free to go.' },
  { skill: 'regex', tier: 2, title: 'What the witnesses wrote', client: maya,
    brief: 'People sent messages about motorbikes. Find every plate number: three big letters, maybe a space, then 1 to 4 digits.',
    learn: '[A-Z] is one big letter and {3} means three of them. A question mark after something means: maybe. {1,4} means from one to four.', example: '[a-z]{2} ?\\d{1,2}', start: '',
    lines: [['WAU 207 nearly hit my goat!', ['WAU 207']], ['I saw AKT12 and BLM 4410', ['AKT12', 'BLM 4410']], ['It was 10 at night, RM 5 lost', []], ['wau207? No, WAU207!', ['WAU207']]], hidden: [['PKR 9 was parked all night', ['PKR 9']], ['Two bikes, no plates', []]],
    hints: ['Build it in three parts: letters, maybe a space, digits.', 'A space with a question mark behind it is a space that may be missing.', '[A-Z]{3} ?\\d{____}'], solution: '[A-Z]{3} ?\\d{1,4}',
    clue: 'The motorbike was WAU 207. It belongs to the kite club, and the key hangs on the wall. So anybody could have used it. But why did it go to the river?' },
  { ...sql, tier: 3, title: 'Trips to the jetty', client: maya, ordered: true,
    brief: 'The river means the jetty. Show who went to the Jetty and how many times, most trips first. With the same number, go by name from A to Z.',
    learn: 'GROUP BY makes one row for each person, and COUNT(*) counts the rows behind it. ORDER BY can use two things: the second decides when the first is equal.', example: 'SELECT place, COUNT(*) AS visits\nFROM visits\nGROUP BY place\nORDER BY visits DESC, place;',
    hints: ['Join people and trips, and keep only the Jetty.', 'Then make one group for each name.', "SELECT p.name, COUNT(*) AS n FROM people p JOIN trips t ON t.person_id = p.id WHERE t.place = '____' GROUP BY ____ ORDER BY n ____, p.name;"],
    solution: "SELECT p.name, COUNT(*) AS trips FROM people p JOIN trips t ON t.person_id = p.id WHERE t.place = 'Jetty' GROUP BY p.id, p.name ORDER BY trips DESC, p.name;",
    clue: 'Hakim went to the jetty three times and Cik Suria once. Jamil never went, so he is free to go. Pak Seman went twice, but that is where his boat is. Two suspects are left.' },
  { skill: 'python', tier: 3, title: 'The secret note', client: maya,
    brief: 'We found a note at the jetty: WKH ZLQJ LV EURNHQ. Every letter was moved 3 places forward in the alphabet. Write decode(text, shift) that moves the letters back. Spaces, numbers and signs stay the same.',
    learn: 'ord("A") is the number of a letter, 65, and chr(65) is the letter again. % 26 makes the alphabet a circle, so one step before A is Z.', example: 'n = ord("C") - 65\nprint(n)\nprint(chr((n + 1) % 26 + 65))',
    start: 'def decode(text, shift):\n    out = ""\n    for ch in text:\n        \n    return out', tests: [['decode("WKH ZLQJ LV EURNHQ", 3)', '"THE WING IS BROKEN"'], ['decode("FRPH DW 10!", 3)', '"COME AT 10!"'], ['decode("BCD", 3)', '"YZA"'], ['decode("IFMMP", 1)', '"HELLO"']],
    hints: ['Go letter by letter. If ch is not a letter, add it as it is.', 'Turn the letter into 0 to 25, take away shift, use % 26, and turn it back.', 'if "A" <= ch <= "Z":\n    ch = chr((ord(ch) - 65 - ____) % 26 + ____)\nout += ch'],
    solution: 'def decode(text, shift):\n    out = ""\n    for ch in text:\n        if "A" <= ch <= "Z":\n            ch = chr((ord(ch) - 65 - shift) % 26 + 65)\n        out += ch\n    return out',
    clue: 'The note says THE WING IS BROKEN. Is that about a bird, or about a kite? Maybe this was never about money.' },
  { skill: 'git', tier: 3, title: 'Somebody changed the key book', client: maya,
    brief: 'The guard keeps the key book in Git. Somebody changed keys.txt after that night. Find the old version, bring it back, and save it in a new commit. Do not touch today.txt.',
    learn: 'git log --oneline lists the commits, and git show shows what one of them changed. git restore --source takes one file from an older commit. HEAD~2 means: two commits before this one.', example: 'git log --oneline\ngit show HEAD~1\ngit restore --source HEAD~1 notes.txt',
    machine: { files: { 'keybook/keys.txt': keys }, setup: ['cd keybook', 'git init', ...save('Keys on festival night'), "sed -i 's/taken by a member of the kite club/not used/' keys.txt", 'git commit -am "Fix spelling"', 'echo "08:00 hall key, guard" > today.txt', ...save('Keys of today')], cwd: 'keybook' },
    goals: [['keys.txt is the old version again', m => data(m, 'keybook/keys.txt') === keys], ['It is saved in a new commit', m => { const c = commits(R(m, 'keybook')); return c.length >= 4 && c[0].tree['keys.txt'] === keys; }], ['today.txt is still there', m => data(m, 'keybook/today.txt') === '08:00 hall key, guard\n']],
    hints: ['"Fix spelling" looks innocent. Use git show HEAD~1 to see what it did.', 'The good version is in the first commit, HEAD~2.', 'git restore --source ____ keys.txt\ngit commit -am "____"'],
    solution: ['git log --oneline', 'git show HEAD~1', 'git restore --source HEAD~2 keys.txt', 'git commit -am "Bring back the real key book"'],
    clue: 'The real line said: 22:31 boat house key, taken by a MEMBER OF THE KITE CLUB. Somebody wanted to hide that.' },
  { ...sql, tier: 4, title: 'Put it all together', client: maya,
    brief: 'One query to end it. Show the name of everybody who is in the kite club, came into the Balai Raya at 21:00 or later, bought a blue raincoat, and went to the Jetty.',
    learn: 'IN checks if something is in a list, and the list can be another SELECT. You can put several of them together with AND, one for each clue.', example: "SELECT name FROM people\nWHERE club = 'no'\n  AND id IN (SELECT person_id FROM trips WHERE place = 'Market');",
    hints: ['Start with the club, and add one clue at a time. Run it each time and see the list get shorter.', 'Three clues need their own small SELECT: visits, sales and trips.', "SELECT name FROM people WHERE club = 'yes' AND id IN (SELECT person_id FROM visits WHERE ____) AND id IN (SELECT person_id FROM sales WHERE ____) AND id IN (SELECT person_id FROM trips WHERE ____);"],
    solution: "SELECT name FROM people WHERE club = 'yes' AND id IN (SELECT person_id FROM visits WHERE place = 'Balai Raya' AND time >= '21:00') AND id IN (SELECT person_id FROM sales WHERE item = 'raincoat' AND colour = 'blue') AND id IN (SELECT person_id FROM trips WHERE place = 'Jetty');",
    clue: 'Only one name is left. Go back to Inspector Maya and tell her who it was.' },
].map((j, i) => ({ ...j, id: `wau-${i + 1}`, chapter: i + 1 }));
