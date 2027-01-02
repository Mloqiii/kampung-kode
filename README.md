<p align="center"><img src="public/logo.png" alt="Wau Code" width="420"></p>

A pixel life game that teaches SQL, Git, Linux, Python, JavaScript, TypeScript, HTML & CSS, Java, C, Lua and Regex. You move to a small Malaysian town with RM20 and a rented room, do real coding jobs, and spend your pay on food, a house, a car and a cat.

**[Play it in your browser](https://waucode.pages.dev/)**

[![Watch the 86 second trailer](public/trailer.jpg)](https://waucode.pages.dev/trailer.mp4)

## How to play

1. Walk with the arrow keys (or A and D) and press Enter at a building. On a phone, tap. The buttons at the bottom go straight to each place.
2. Open **Work** and pick a job. Read the short lesson, then type real code or commands.
3. Hand it in. You are paid if the result is right, however you got there.
4. Jobs use energy. Eat at the kopitiam or sleep to get it back. Sleep is always free.
5. Spend your money, collect achievements and get promoted from Intern to National treasure.
6. Every job also gives you tickets for the arcade, the lake and the Bug tower, and makes your garden grow.
7. Every new level gives you a talent point. Open your name at the top left to use it.

There are 168 jobs in 11 skills, from a first `ls` to window functions, rebasing, closures and grid layouts. In 22 of them the code is already there, but it is broken, and you find the bug. Each job has three hints, and the code box has line numbers and marks the line of an error. At Pondok Polis you can also solve a mystery in eight chapters with SQL, Linux, regex, Python and Git. Around the jobs there are 150 achievements, a tower with 12 monsters that ask coding questions, 11 townspeople to get to know, 8 arcade games, fishing, a garden, a kitchen, hidden treasure, 6 businesses to own, 9 talents, pets, hats, 20 emotes, 8 homes with furniture that you arrange yourself, a town board with small goals, and calm music that changes with the day. The bus takes you to Bandar Data, a second town with 12 data analyst jobs: clean messy data, count it, draw it as a chart and explain it. Each of the 11 townspeople also has a personal story: once you are friends, they ask for your help with real code, in three chapters each.

Press **Esc** (or the menu button) for settings, help and quitting, and **F** (or the button next to it) for full screen. An iPhone cannot fill the screen with a web page, so there the game shows how to put it on the Home Screen.

The game saves by itself in your browser, and you can save to a file from your profile.

## How it works

- **SQL** runs on a real SQLite database in the browser ([sql.js](https://github.com/sql-js/sql.js)). Answers are also checked against a second, hidden set of data, so typing the values in does not pass.
- **Python** is real CPython in the browser ([Pyodide](https://pyodide.org)). It downloads only when you open a Python job.
- **JavaScript** runs natively in a worker that is thrown away after each run. **Lua** is real Lua 5.4 ([wasmoon](https://github.com/ceifa/wasmoon)).
- **TypeScript** goes through the real TypeScript compiler, so type mistakes are caught as they would be at work. It downloads only when you open a TypeScript job.
- **Java** is real Java. The official compiler, javac, runs in the browser and [TeaVM](https://teavm.org) turns the program into WebAssembly ([java-wasm](https://github.com/live-codes/java)). It downloads only when you open a Java job, and it needs a browser from about 2024 or later.
- **C** runs in a small interpreter ([JSCPP](https://github.com/felixhao28/JSCPP)). It covers the basics, but not `struct` or `malloc`. **Regex** uses the browser's own engine.
- **HTML and CSS** are drawn live in a locked frame with no scripts and no network, and the checks look at the finished page.
- **Linux and Git** are simulated in `src/engines`, with files, pipes, permissions, commits, merges and remotes.
- Your code runs in a separate worker that is stopped after 5 seconds. It cannot freeze the page or reach your save.
- **Rules are separate from drawing.** `src/game/rules.js` takes a state and an action and returns a new state, with no screen, clock or storage.
- **Duels** in the colosseum are live between two to four players, and friends can watch: they see the points and can cheer, but the server sends them no questions until the duel is over. A small server on Cloudflare Workers, with one Durable Object for each room, picks the questions, keeps the time and counts the points. Code runs in the player's own browser on data from the server, and the server checks what came out. Players need only a nickname and a secret code; the server stores a hash of the code.
- **Friends in one town** use the same server. Up to 8 players share a street with a town code, and only starts, turns and stops are sent: every game works out the steps in between. Friends can only send ready-made calls such as “Follow me!”, and nothing in your save can be changed by them.
- **The friend list** shows who is playing now, and one button takes you to their town. Friends can visit your home while you are away, water one plant a day and leave a ready-made sticker in the guest book. Both people have to agree before either sees anything. For accepted friends, the server keeps when you last played and a small picture of your home.
- **The lepak table** at the kopitiam is for friends in the same town. Somebody pays for teh tarik, and everybody at the table gets energy.
- **Team projects** let two to four friends build one real thing at the same time: a website, a Python program or a report. Each project has 8 parts in different languages. Everybody takes one part, the others see the code while it is typed, and at the end the parts become one file that you can keep. The browser of the player who wrote a part checks it, so the server trusts it, and the prizes are small for that reason.
- **Boss raids** give every player their own questions at the same time, and the server checks every answer. At half health, the boss puts up a shield that only solved puzzles can break.
- **The weekly tournament** has five questions in one language, the same for everybody, and one try of ten minutes. The server keeps the clock and the key. A new one starts every Monday.

| Folder | What is inside |
|---|---|
| `src/jobs` | The jobs, their lessons, hints, sample answers and checks |
| `src/engines` | The terminal, Git, and a checker for each language |
| `src/game` | Rules, prices, achievements and saving |
| `src/draw` | All the pixel art and the logo |
| `src/sound` | The songs and sound effects |
| `src/ui` | The screens and arcade games |
| `server` | The server for duels, shared towns, the friend list, home visits, team projects, raids and the tournament |

## Run it

Needs Node.js 24.

```
npm install
npm run dev
npm test
npm run build
```

For everything with friends, start the server too:

```
cd server
npm install
npm run dev
```

The game is hosted on Cloudflare Pages, and `npm run deploy` puts a new version online. The game used to be called Kampung Kode. The page in `old-address` is what people see at its old addresses, and it helps players take their saved game along. `npm run deploy-old-address` puts it online.

The tests solve every job with its sample answer, make sure an empty answer fails, and check pay, prices, saving and who may visit whom. They also play duels, team projects, raids and the tournament, and solve every kind of duel question.

## Credits

All pixel art, including the logo, is original and drawn by code in `src/draw`. No image packs are used. All music and sound effects are original too, written as notes in `src/sound` and played by the browser. The game uses no sound files. The song in the trailer is original as well. `node scripts/make-logo.mjs` writes the logo files.

Fonts: Jersey 15, Atkinson Hyperlegible and JetBrains Mono (SIL Open Font License). Pyodide is under the Mozilla Public License 2.0 TypeScript under the Apache License 2.0, and sql.js, wasmoon and JSCPP under the MIT License. java-wasm and TeaVM are under the Apache License 2.0, and the javac inside them under the GNU GPL 2 with the Classpath Exception. Their licence texts and the links to their source code are published with the game in `java/`.
