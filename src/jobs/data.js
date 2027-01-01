// The data jobs of Menara Data in Bandar Data: clean it, count it, draw it, explain it. They are not in `jobs`, because they belong to the other town.
const schema = `CREATE TABLE raw (id INTEGER PRIMARY KEY, code TEXT, town TEXT, amount TEXT);
CREATE TABLE sales (id INTEGER PRIMARY KEY, day TEXT, town TEXT, item TEXT, qty INTEGER, price INTEGER);
`;
const values = (t, rows) => `INSERT INTO ${t} VALUES ${rows.map(r => `(${r.map(v => v === null ? 'NULL' : typeof v === 'string' ? `'${v}'` : v).join(',')})`).join(',')};\n`;
function shop(towns, k) { // the same kind of shop, with other towns and other numbers
  const items = [['Kopi', 3], ['Laksa', 9], ['Satay', 12], ['Kek', 25]], months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06'];
  const sales = Array.from({ length: 36 }, (_, i) => { const [item, price] = items[(i * k + (i >> 2)) % 4]; return [i + 1, `${months[i / 6 | 0]}-${String(1 + i * 7 % 27).padStart(2, '0')}`, towns[(i * 5 + (i % 7) * k) % towns.length], item, 1 + (i * 3 + k) % 5 + (i / 12 | 0), price]; });
  const spell = [t => t, t => t.toUpperCase(), t => ` ${t}`, t => `${t.toLowerCase()} `];
  const raw = Array.from({ length: 18 }, (_, i) => [i + 1, `A${100 + (i % 5 === 4 ? i - 2 : i)}`, spell[(i + k) % 4](towns[i % towns.length]), (i + k) % 6 === 2 ? null : `RM ${10 + i * k}.50`]);
  return schema + values('raw', raw) + values('sales', sales);
}
const sql = { skill: 'sql', sets: [shop(['Ipoh', 'Melaka', 'Johor', 'Kuching'], 3), shop(['Klang', 'Taiping', 'Muar'], 5)], tables: [['raw', 'id, code, town, amount (straight from the shops, nobody cleaned it)'], ['sales', 'id, day, town, item, qty, price']] };

export const data = [
  { ...sql, tier: 1, title: 'How many holes?', client: 'Puan Salina', cols: 'all_rows, filled',
    brief: 'First day, first rule: look before you count. How many rows are in raw, and how many of them have an amount? Show both numbers in one row.',
    learn: 'COUNT(*) counts all rows. COUNT(column) skips the rows where this column is NULL, which means empty. The difference is your number of holes.', example: 'SELECT COUNT(*) AS rows, COUNT(code) AS codes\nFROM raw;',
    hints: ['Press the raw button and look for NULL.', 'You need two counts in the same SELECT.', 'SELECT COUNT(*) AS all_rows, COUNT(____) AS filled FROM raw;'],
    solution: 'SELECT COUNT(*) AS all_rows, COUNT(amount) AS filled FROM raw;' },
  { ...sql, tier: 1, title: 'One town, four spellings', client: 'Puan Salina', ordered: true, cols: 'town',
    brief: 'The shops typed " ipoh", "IPOH" and "Ipoh ", and the computer thinks they are different towns! Show each town once, in capital letters, without spaces around it, A to Z.',
    learn: 'TRIM removes the spaces at the start and the end. UPPER makes capital letters. You can put one inside the other. DISTINCT then shows every value only once.', example: "SELECT UPPER(TRIM('  hello ')) AS clean;",
    hints: ['First try UPPER(TRIM(town)) without DISTINCT.', 'DISTINCT goes right behind SELECT.', 'SELECT DISTINCT UPPER(____(town)) AS town FROM raw ORDER BY ____;'],
    solution: 'SELECT DISTINCT UPPER(TRIM(town)) AS town FROM raw ORDER BY town;' },
  { ...sql, tier: 1, title: 'Your first chart', client: 'Encik Farid', ordered: true, chart: 'bar', cols: 'town, total',
    brief: 'Which town earns the most? Show each town and its total from sales (qty times price), highest first. Press Run, and the game draws your answer as a bar chart.',
    learn: 'A bar chart needs two columns: a name and a number. GROUP BY makes one row for each name. Sort the bars, and everybody sees the winner in one second.', example: 'SELECT item, COUNT(*) AS times\nFROM sales\nGROUP BY item\nORDER BY times DESC;',
    hints: ['One sale is worth qty * price.', 'SUM adds them up for each town.', 'SELECT town, SUM(____ * ____) AS total FROM sales GROUP BY ____ ORDER BY total DESC;'],
    solution: 'SELECT town, SUM(qty * price) AS total FROM sales GROUP BY town ORDER BY total DESC;' },
  { skill: 'python', tier: 1, title: 'Money is not text', client: 'Puan Salina',
    brief: 'The amounts look like "RM 1,250.50". Nobody can add that up! Write clean(text) that gives the number, such as 1250.5.',
    learn: 'replace(a, b) changes every a into b, and with an empty b it removes them. float turns a text into a number with decimals, and it ignores spaces around it.', example: 'text = "10 kg"\nprint(float(text.replace("kg", "")))',
    start: 'def clean(text):\n    ', tests: [['clean("RM 1,250.50")', '1250.5'], ['clean("RM12.00")', '12.0'], ['clean(" RM 3 ")', '3.0'], ['clean("RM 1,000,000")', '1000000.0']],
    hints: ['Two things must go: RM and the commas.', 'You can write one replace behind the other.', 'return float(text.replace("RM", "").replace("____", ""))'],
    solution: 'def clean(text):\n    return float(text.replace("RM", "").replace(",", ""))' },
  { ...sql, tier: 2, title: 'Counted twice', client: 'Cik Hui Min', ordered: true, cols: 'code, times',
    brief: 'Every order has its own code, but some came in two times. Show each code that is in raw more than once and how many times, sorted by code.',
    learn: 'WHERE tests single rows before they are grouped. HAVING tests the groups afterwards, so it may use COUNT(*). This is the normal way to find duplicates.', example: 'SELECT item, COUNT(*) AS n\nFROM sales\nGROUP BY item\nHAVING COUNT(*) > 5;',
    hints: ['Group by code.', 'Keep only the groups with more than one row.', 'SELECT code, COUNT(*) AS times FROM raw GROUP BY code HAVING ____ > 1 ORDER BY code;'],
    solution: 'SELECT code, COUNT(*) AS times FROM raw GROUP BY code HAVING COUNT(*) > 1 ORDER BY code;' },
  { ...sql, tier: 2, title: 'Up or down?', client: 'Encik Farid', ordered: true, chart: 'line', cols: 'month, total',
    brief: 'The boss asks if we are growing. Show each month, like 2026-01, with its total (qty times price), oldest first. Run it to see the line.',
    learn: 'A line chart shows how something changes over time, so the time goes from old to new. substr(text, 1, 7) takes the first 7 letters: of 2026-03-15 that is 2026-03.', example: "SELECT substr('2026-03-15', 1, 4) AS year;",
    hints: ['The month is hidden inside day.', 'Group by the month, and sort by it too.', 'SELECT substr(day, 1, ____) AS month, SUM(qty * price) AS total FROM sales GROUP BY month ORDER BY ____;'],
    solution: 'SELECT substr(day, 1, 7) AS month, SUM(qty * price) AS total FROM sales GROUP BY month ORDER BY month;' },
  { skill: 'python', tier: 2, title: 'The average that lies', client: 'Arjun',
    brief: 'Nine people earn RM2,000 and one earns RM1,000,000. The average says that everybody is rich! Write median(numbers): the one in the middle after sorting. With an even count, it is the average of the two in the middle.',
    learn: 'sorted gives a new list from small to large. // divides and drops the rest, so len(a) // 2 is the place in the middle. % 2 is 0 for an even count.', example: 'a = sorted([9, 1, 5])\nprint(a)\nprint(a[len(a) // 2])',
    start: 'def median(numbers):\n    a = sorted(numbers)\n    ', tests: [['median([9, 1, 5])', '5'], ['median([4, 1, 3, 2])', '2.5'], ['median([2000, 2000, 1000000])', '2000'], ['median([7])', '7'], ['median([10, 20])', '15.0']],
    hints: ['Find the middle place first: m = len(a) // 2.', 'For an even count you need a[m - 1] and a[m].', 'm = len(a) // 2\nif len(a) % 2 == 1:\n    return a[m]\nreturn (a[____] + a[m]) / 2'],
    solution: 'def median(numbers):\n    a = sorted(numbers)\n    m = len(a) // 2\n    if len(a) % 2 == 1:\n        return a[m]\n    return (a[m - 1] + a[m]) / 2' },
  { ...sql, tier: 2, title: 'Small, medium, big', client: 'Cik Hui Min', chart: 'bar', cols: 'size, orders',
    brief: 'Put every sale in a box by its value (qty times price): small is under 20, medium is from 20 to under 60, and big is the rest. Show each size and the number of orders.',
    learn: 'CASE chooses a value for each row. It takes the first WHEN that is true, so the second test does not have to repeat the first. ELSE is for everything that is left.', example: "SELECT item, CASE WHEN price < 10 THEN 'cheap' ELSE 'not cheap' END AS kind\nFROM sales LIMIT 5;",
    hints: ['Write the CASE first, without grouping, and look at it.', 'Give it the name size with AS, and group by size.', "SELECT CASE WHEN qty * price < 20 THEN 'small' WHEN ____ THEN 'medium' ELSE 'big' END AS size, COUNT(*) AS orders FROM sales GROUP BY size;"],
    solution: "SELECT CASE WHEN qty * price < 20 THEN 'small' WHEN qty * price < 60 THEN 'medium' ELSE 'big' END AS size, COUNT(*) AS orders FROM sales GROUP BY size;" },
  { ...sql, tier: 3, title: 'A piece of the cake', client: 'Encik Farid', ordered: true, chart: 'bar', cols: 'item, percent',
    brief: 'How much of all our money comes from each item? Show the item and its percent of the total, with 1 decimal, biggest first.',
    learn: 'A SELECT in brackets can give you one number, such as the total of everything. Multiply by 100.0 and not by 100, or SQL drops the decimals. ROUND(x, 1) keeps one decimal.', example: 'SELECT ROUND(100.0 * 7 / (SELECT COUNT(*) FROM sales), 1) AS percent;',
    hints: ['First make the total for each item.', 'Then divide it by (SELECT SUM(qty * price) FROM sales).', 'SELECT item, ROUND(100.0 * SUM(qty * price) / (SELECT ____ FROM sales), 1) AS percent FROM sales GROUP BY item ORDER BY percent DESC;'],
    solution: 'SELECT item, ROUND(100.0 * SUM(qty * price) / (SELECT SUM(qty * price) FROM sales), 1) AS percent FROM sales GROUP BY item ORDER BY percent DESC;' },
  { skill: 'python', tier: 3, title: 'One number looks wrong', client: 'Arjun',
    brief: 'Somebody typed 4500 when they meant 45. Write strange(numbers) that gives a list of all numbers that are more than 5 times the median. median is already there.',
    learn: 'A value far away from all the others is called an outlier. The median hardly moves when one number is crazy, so it is a good ruler to measure with. Never delete an outlier without asking: sometimes it is the most important one.', example: 'limit = 10\nprint([n for n in [4, 12, 7] if n > limit])',
    start: 'def median(numbers):\n    a = sorted(numbers)\n    m = len(a) // 2\n    return a[m] if len(a) % 2 else (a[m - 1] + a[m]) / 2\n\ndef strange(numbers):\n    ', tests: [['strange([45, 50, 4500, 40])', '[4500]'], ['strange([1, 2, 3])', '[]'], ['strange([10, 10, 51, 50, 10])', '[51]'], ['strange([2, 900, 3, 800, 2, 3, 2])', '[900, 800]']],
    hints: ['Work out the limit one time, before you look at the numbers.', 'limit = 5 * median(numbers)', 'limit = 5 * median(numbers)\nreturn [n for n in numbers if ____]'],
    solution: 'def median(numbers):\n    a = sorted(numbers)\n    m = len(a) // 2\n    return a[m] if len(a) % 2 else (a[m - 1] + a[m]) / 2\n\ndef strange(numbers):\n    limit = 5 * median(numbers)\n    return [n for n in numbers if n > limit]' },
  { ...sql, tier: 3, title: 'Better than last month?', client: 'Encik Farid', ordered: true, cols: 'month, total, change',
    brief: 'Show each month, its total, and the change since the month before, oldest first. The first month has nothing to compare with, so its change stays empty.',
    learn: 'LAG(x) OVER (ORDER BY y) looks at x in the row before this one. WITH gives a name to a small query, so you can use its result like a table.', example: 'WITH t AS (SELECT item, SUM(qty) AS n FROM sales GROUP BY item)\nSELECT item, n, LAG(n) OVER (ORDER BY item) AS before FROM t;',
    hints: ['Take your query with the monthly totals and put it inside WITH m AS ( … ).', 'The change is this total minus the total before it.', 'WITH m AS (SELECT substr(day, 1, 7) AS month, SUM(qty * price) AS total FROM sales GROUP BY month)\nSELECT month, total, total - LAG(____) OVER (ORDER BY ____) AS change FROM m ORDER BY month;'],
    solution: 'WITH m AS (SELECT substr(day, 1, 7) AS month, SUM(qty * price) AS total FROM sales GROUP BY month)\nSELECT month, total, total - LAG(total) OVER (ORDER BY month) AS change FROM m ORDER BY month;' },
  { skill: 'python', tier: 3, title: 'Say it in one sentence', client: 'Puan Salina',
    brief: 'The boss has ten seconds. headline(sales) gets pairs such as ["Ipoh", 30]. Add up each town, and return one sentence about the best one: "Ipoh made RM50, 50% of the total". Round the percent to a whole number.',
    learn: 'A report is not a big table. It is the one thing that somebody must know. A dict keeps a total for each name: get(name, 0) gives 0 when the name is new.', example: 'total = {}\nfor name, n in [["a", 1], ["b", 2], ["a", 3]]:\n    total[name] = total.get(name, 0) + n\nprint(total)\nprint(max(total, key=total.get))',
    start: 'def headline(sales):\n    total = {}\n    ', tests: [['headline([["Ipoh", 30], ["Muar", 50], ["Ipoh", 20], ["Ipoh", 10]])', '"Ipoh made RM60, 55% of the total"'], ['headline([["Klang", 10]])', '"Klang made RM10, 100% of the total"'], ['headline([["A", 1], ["B", 2]])', '"B made RM2, 67% of the total"']],
    hints: ['The example already adds up and finds the best name.', 'The percent is round(100 * total[best] / sum(total.values())).', 'best = max(total, key=total.get)\npercent = round(100 * total[best] / sum(____))\nreturn f"{best} made RM{total[best]}, {percent}% of the total"'],
    solution: 'def headline(sales):\n    total = {}\n    for town, n in sales:\n        total[town] = total.get(town, 0) + n\n    best = max(total, key=total.get)\n    percent = round(100 * total[best] / sum(total.values()))\n    return f"{best} made RM{total[best]}, {percent}% of the total"' },
].map((j, i) => ({ ...j, id: `data-${i + 1}`, town: 'data' }));
