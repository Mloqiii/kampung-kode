<p align="center"><img src="public/logo.png" alt="Kampung Kode" width="520"></p>

A pixel life game that teaches SQL, Git, Linux and Python. You move to a small Malaysian town with RM20 and a rented room, do real coding jobs, and spend your pay on food, a house, a car and a cat.

## How to play

1. Walk with the arrow keys (or A and D) and press Enter at a building. On a phone, tap. The buttons at the bottom go straight to each place.
2. Open **Work** and pick a job. Read the short lesson, then type real code or commands.
3. Hand it in. You are paid if the result is right, however you got there.
4. Jobs use energy. Eat at the kopitiam or sleep to get it back. Sleep is always free.
5. Spend your money, collect achievements and get promoted from Intern to Village legend.

There are 48 jobs, 12 for each skill, from a first `ls` to window functions, rebasing and classes. Each job has three hints. The game saves by itself in your browser, and you can save to a file from your profile.

## How it works

- **SQL** runs on a real SQLite database in the browser ([sql.js](https://github.com/sql-js/sql.js)). Answers are also checked against a second, hidden set of data, so typing the values in does not pass.
- **Python** is real CPython in the browser ([Pyodide](https://pyodide.org)). It downloads only when you open a Python job.
- **Linux and Git** are simulated in `src/engines`, with files, pipes, permissions, commits, merges and remotes.
- Your code runs in a separate worker that is stopped after 5 seconds. It cannot freeze the page or reach your save.
- **Rules are separate from drawing.** `src/game/rules.js` takes a state and an action and returns a new state, with no screen, clock or storage. A multiplayer server could run the same file, but it must also check the answers itself.

| Folder | What is inside |
|---|---|
| `src/jobs` | The jobs, their lessons, hints, sample answers and checks |
| `src/engines` | The terminal, Git, SQL and Python checkers |
| `src/game` | Rules, prices, achievements and saving |
| `src/draw` | All the pixel art and the logo |
| `src/ui` | The screens |

## Run it

Needs Node.js 24.

```
npm install
npm run dev
npm test
npm run build
```

The tests solve every job with its sample answer, make sure an empty answer fails, and check pay, prices and saving.

## Credits

All pixel art, including the logo, is original and drawn by code in `src/draw`. No image packs are used. `node scripts/make-logo.mjs` writes the logo files.

Fonts: Jersey 15, Atkinson Hyperlegible and JetBrains Mono (SIL Open Font License). Pyodide is under the Mozilla Public License 2.0 and sql.js under the MIT License.
