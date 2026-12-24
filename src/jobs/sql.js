// One small kopitiam database. `today` is what the player sees; `hidden` is different data used to
// make sure the query really works the answer out.
const schema = `
CREATE TABLE menu (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price REAL);
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, town TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, menu_id INTEGER, qty INTEGER, order_date TEXT);
CREATE TABLE staff (id INTEGER PRIMARY KEY, name TEXT, role TEXT, salary INTEGER, manager_id INTEGER);
`;
const insert = (t, rows) => `INSERT INTO ${t} VALUES ${rows.map(r => `(${r.map(v => v === null ? 'NULL' : typeof v === 'string' ? `'${v}'` : v).join(',')})`).join(',')};\n`;
const data = d => schema + Object.entries(d).map(([t, rows]) => insert(t, rows)).join('');

const today = {
  menu: [[1, 'Nasi Lemak', 'Rice', 5.5], [2, 'Nasi Goreng', 'Rice', 7], [3, 'Mee Goreng', 'Noodles', 6.5], [4, 'Laksa', 'Noodles', 8], [5, 'Roti Canai', 'Bread', 1.8], [6, 'Roti Bakar', 'Bread', 2.5], [7, 'Teh Tarik', 'Drinks', 2.2], [8, 'Kopi O', 'Drinks', 1.9], [9, 'Milo Ais', 'Drinks', 3.2]],
  customers: [[1, 'Aisyah', 'Ipoh'], [2, 'Wei Jie', 'Taiping'], [3, 'Kavitha', 'Ipoh'], [4, 'Hafiz', 'Kampar'], [5, 'Mei Ling', 'Ipoh'], [6, 'Raj', 'Taiping'], [7, 'Farah', 'Kampar'], [8, 'Jonah', 'Gopeng']],
  orders: [[1, 1, 1, 2, '2026-01-04'], [2, 1, 7, 2, '2026-01-04'], [3, 2, 4, 1, '2026-01-09'], [4, 3, 5, 4, '2026-01-15'], [5, 3, 7, 3, '2026-01-20'], [6, 1, 2, 1, '2026-02-02'], [7, 4, 3, 2, '2026-02-05'], [8, 5, 1, 3, '2026-02-11'], [9, 5, 9, 1, '2026-02-14'], [10, 3, 4, 2, '2026-02-20'], [11, 6, 5, 2, '2026-03-01'], [12, 2, 1, 1, '2026-03-03'], [13, 5, 6, 2, '2026-03-08'], [14, 1, 8, 1, '2026-03-12'], [15, 4, 4, 1, '2026-03-20']],
  staff: [[1, 'Rosnah', 'Manager', 5200, null], [2, 'Din', 'Cook', 3400, 1], [3, 'Priya', 'Cook', 3900, 1], [4, 'Uncle Lim', 'Supervisor', 3600, 1], [5, 'Jo', 'Waiter', 2100, 4], [6, 'Siti', 'Waiter', 2300, 4], [7, 'Arun', 'Barista', 3800, 4]],
};
const hidden = {
  menu: [[1, 'Nasi Lemak', 'Rice', 4.8], [2, 'Nasi Kerabu', 'Rice', 9.5], [3, 'Bihun Sup', 'Noodles', 6], [4, 'Laksa', 'Noodles', 7.2], [5, 'Roti Canai', 'Bread', 2], [6, 'Kaya Toast', 'Bread', 3.1], [7, 'Teh Tarik', 'Drinks', 2.4], [8, 'Nasi Dagang', 'Rice', 8.8], [9, 'Sirap', 'Drinks', 1.5], [10, 'Mee Rebus', 'Noodles', 6.6]],
  customers: [[1, 'Aiman', 'Muar'], [2, 'Li Na', 'Muar'], [3, 'Suresh', 'Batu Pahat'], [4, 'Nadia', 'Kluang'], [5, 'Ben', 'Kluang'], [6, 'Deepa', 'Muar'], [7, 'Zul', 'Muar']],
  orders: [[1, 2, 2, 1, '2026-04-01'], [2, 2, 4, 2, '2026-04-03'], [3, 3, 8, 1, '2026-04-18'], [4, 2, 7, 5, '2026-05-02'], [5, 4, 1, 2, '2026-05-06'], [6, 4, 3, 3, '2026-05-10'], [7, 6, 10, 1, '2026-05-29'], [8, 4, 5, 6, '2026-06-02'], [9, 3, 6, 2, '2026-06-07'], [10, 1, 4, 3, '2026-06-09'], [11, 1, 2, 1, '2026-06-30']],
  staff: [[1, 'Hana', 'Manager', 4800, null], [2, 'Chong', 'Cook', 5000, 1], [3, 'Vimala', 'Cook', 3000, 1], [4, 'Amir', 'Supervisor', 3100, 1], [5, 'Tan', 'Waiter', 3300, 4], [6, 'Lina', 'Barista', 2600, 4]],
};
export const sqlSets = [data(today), data(hidden)];
export const sqlTables = [['menu', 'id, name, category, price'], ['customers', 'id, name, town'], ['orders', 'id, customer_id, menu_id, qty, order_date'], ['staff', 'id, name, role, salary, manager_id']];

export default [
  { id: 'sql-1', tier: 1, title: 'Print the whole menu', client: 'Mak Cik Rosnah',
    brief: 'Our new menu board is empty! Show me everything in the menu table.',
    learn: 'A database keeps data in tables, like sheets. SELECT asks for columns and FROM says which table. A star means every column.', example: 'SELECT * FROM staff;',
    hints: ['You need two words: SELECT to pick columns, and FROM to pick the table.', 'The example shows everything in staff. You want the menu table.', 'SELECT * FROM ____;'],
    solution: 'SELECT * FROM menu;' },
  { id: 'sql-2', tier: 1, title: 'Cheap eats list', client: 'Hafiz the student',
    brief: 'I only have five ringgit left until Friday. Show the name and price of food and drinks that cost less than 5.',
    learn: 'WHERE keeps only the rows that pass a test. You can compare numbers with <, >, = and more.', example: 'SELECT name, salary FROM staff WHERE salary > 3500;',
    hints: ['Pick just two columns: name and price.', 'Add WHERE after the table name, then a test on price.', 'SELECT name, price FROM menu WHERE price ____;'],
    solution: 'SELECT name, price FROM menu WHERE price < 5;' },
  { id: 'sql-3', tier: 1, title: 'The premium three', client: 'Mak Cik Rosnah',
    brief: 'Tourists are coming. Show the name and price of the 3 most expensive things on the menu, most expensive first.',
    learn: 'ORDER BY sorts rows. Add DESC for biggest first. LIMIT keeps only the first few.', example: 'SELECT name, salary FROM staff ORDER BY salary DESC LIMIT 2;', ordered: true,
    hints: ['Sort first, then cut the list short.', 'ORDER BY price sorts cheapest first. What word flips it?', 'SELECT name, price FROM menu ORDER BY price ____ LIMIT ____;'],
    solution: 'SELECT name, price FROM menu ORDER BY price DESC LIMIT 3;' },
  { id: 'sql-4', tier: 2, title: 'Nasi night', client: 'Uncle Lim',
    brief: 'Tonight is nasi night. Show the name and price of every menu item whose name starts with Nasi, cheapest first.',
    learn: 'LIKE matches part of some text. The % sign means "anything here".', example: "SELECT name FROM customers WHERE name LIKE 'A%';", ordered: true,
    hints: ['Use LIKE in your WHERE, not =.', "'Nasi%' means: Nasi, followed by anything.", "SELECT name, price FROM menu WHERE name LIKE '____' ORDER BY ____;"],
    solution: "SELECT name, price FROM menu WHERE name LIKE 'Nasi%' ORDER BY price;" },
  { id: 'sql-5', tier: 2, title: 'Where are they from?', client: 'Kak Priya',
    brief: 'We want to run a van to the town with the most customers. Show each town and how many customers live there, biggest number first.',
    learn: 'GROUP BY puts rows with the same value into one pile. COUNT(*) counts each pile. Others are SUM, AVG, MIN and MAX.', example: 'SELECT role, COUNT(*) FROM staff GROUP BY role;',
    hints: ['One row per town means GROUP BY town.', 'Show two columns: town, and COUNT(*).', 'SELECT town, COUNT(*) AS total FROM customers GROUP BY ____ ORDER BY ____ DESC;'],
    solution: 'SELECT town, COUNT(*) AS total FROM customers GROUP BY town ORDER BY total DESC;' },
  { id: 'sql-6', tier: 2, title: 'New prices', client: 'Mak Cik Rosnah',
    brief: 'Sugar went up again. Add 0.50 to the price of everything in the Drinks category. Do not touch the food!',
    learn: 'UPDATE changes rows that already exist. Always add WHERE, or every row changes. That mistake is famous.', example: "UPDATE staff SET salary = salary + 100 WHERE role = 'Cook';",
    verify: 'SELECT id, name, price FROM menu ORDER BY id;',
    hints: ['UPDATE menu, then SET the price to itself plus something.', "Only drinks: WHERE category = 'Drinks'.", "UPDATE menu SET price = price + ____ WHERE category = '____';"],
    solution: "UPDATE menu SET price = price + 0.5 WHERE category = 'Drinks';" },
  { id: 'sql-7', tier: 3, title: 'Who ordered what?', client: 'Kak Priya',
    brief: 'The orders table only has ID numbers. Show the customer name, the menu item name and the qty for every order.',
    learn: 'JOIN glues two tables together where a number matches. Short names (o, c) save typing and say which table a column is from.', example: 'SELECT c.name, o.order_date\nFROM orders o\nJOIN customers c ON c.id = o.customer_id;', cols: 'customer name, menu item name, qty',
    hints: ['Start from orders. It holds the IDs for both other tables.', 'You need two JOINs: one to customers and one to menu.', 'SELECT c.name, m.name, o.qty FROM orders o JOIN customers c ON ____ JOIN menu m ON ____;'],
    solution: 'SELECT c.name AS customer, m.name AS item, o.qty FROM orders o JOIN customers c ON c.id = o.customer_id JOIN menu m ON m.id = o.menu_id;' },
  { id: 'sql-8', tier: 3, title: 'We miss you', client: 'Uncle Lim',
    brief: 'I want to send a free teh tarik voucher to customers who have never ordered. Show their names.',
    learn: 'LEFT JOIN keeps every row from the first table, even with no match. Where there is no match, the other columns are NULL. Test for that with IS NULL.', example: 'SELECT m.name\nFROM menu m\nLEFT JOIN orders o ON o.menu_id = m.id\nWHERE o.id IS NULL;',
    hints: ['A normal JOIN would drop exactly the people you are looking for.', 'LEFT JOIN from customers to orders, then keep the ones with no order.', 'SELECT c.name FROM customers c LEFT JOIN orders o ON ____ WHERE o.id ____;'],
    solution: 'SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;' },
  { id: 'sql-9', tier: 3, title: 'Best earners', client: 'Mak Cik Rosnah',
    brief: 'Which dishes really make money? Show each menu item name and its total sales in ringgit (qty times price), but only items with total sales above 10. Biggest first.',
    learn: 'WHERE filters rows before grouping. HAVING filters the groups after they are added up.', example: 'SELECT role, AVG(salary) AS pay\nFROM staff\nGROUP BY role\nHAVING AVG(salary) > 3000;', ordered: true,
    hints: ['Join orders to menu, then group by the item.', 'Total sales is SUM(o.qty * m.price). Filter it with HAVING, not WHERE.', 'SELECT m.name, SUM(____) AS sales FROM orders o JOIN menu m ON m.id = o.menu_id GROUP BY m.id HAVING ____ ORDER BY sales DESC;'],
    solution: 'SELECT m.name, SUM(o.qty * m.price) AS sales FROM orders o JOIN menu m ON m.id = o.menu_id GROUP BY m.id HAVING SUM(o.qty * m.price) > 10 ORDER BY sales DESC;' },
  { id: 'sql-10', tier: 4, title: 'Paid more than the boss', client: 'The auditor from KL',
    brief: 'An interview classic, but this time it is real. Show the names of staff who earn more than their own manager.',
    learn: 'A table can join to itself. Give it two nicknames and treat it as two tables: one for the worker, one for the manager.', example: 'SELECT s.name, b.name AS boss\nFROM staff s\nJOIN staff b ON b.id = s.manager_id;',
    hints: ['Use staff twice: once as s (staff) and once as b (boss).', 'Join where b.id = s.manager_id, then compare the two salaries.', 'SELECT s.name FROM staff s JOIN staff b ON b.id = s.manager_id WHERE ____ > ____;'],
    solution: 'SELECT s.name FROM staff s JOIN staff b ON b.id = s.manager_id WHERE s.salary > b.salary;' },
  { id: 'sql-11', tier: 4, title: 'Star of each category', client: 'Kak Priya',
    brief: 'For the new menu cover, show the most expensive item in each category: category, name and price.',
    learn: 'A window function gives each row a rank inside its own group, without squashing rows together like GROUP BY does. WITH names a query so you can use it in the next step.', example: 'WITH ranked AS (\n  SELECT name, role, RANK() OVER (PARTITION BY role ORDER BY salary DESC) AS r\n  FROM staff\n)\nSELECT name, role FROM ranked WHERE r = 1;',
    hints: ['Rank items inside each category, then keep rank 1.', 'PARTITION BY category ORDER BY price DESC goes inside OVER ( ).', 'WITH ranked AS (SELECT category, name, price, RANK() OVER (____) AS r FROM menu) SELECT category, name, price FROM ranked WHERE ____;'],
    solution: 'WITH ranked AS (SELECT category, name, price, RANK() OVER (PARTITION BY category ORDER BY price DESC) AS r FROM menu) SELECT category, name, price FROM ranked WHERE r = 1;' },
  { id: 'sql-12', tier: 4, title: 'Growing month by month', client: 'The bank officer',
    brief: 'For the loan form, show each month (like 2026-01), the sales in that month, and the running total so far. Oldest month first.',
    learn: 'SUM( ) OVER (ORDER BY month) adds up everything so far. Work out the monthly totals first in a WITH, then add the running total. substr(text, 1, 7) keeps the first 7 letters.', example: "SELECT substr('2026-01-04', 1, 7);  -- 2026-01", ordered: true,
    hints: ['Do it in two steps. Step one: one row per month with its sales.', 'Step two: SUM(sales) OVER (ORDER BY month) on those rows.', 'WITH monthly AS (SELECT substr(o.order_date, 1, 7) AS month, SUM(o.qty * m.price) AS sales FROM orders o JOIN menu m ON m.id = o.menu_id GROUP BY ____) SELECT month, sales, SUM(sales) OVER (____) FROM monthly ORDER BY month;'],
    solution: 'WITH monthly AS (SELECT substr(o.order_date, 1, 7) AS month, SUM(o.qty * m.price) AS sales FROM orders o JOIN menu m ON m.id = o.menu_id GROUP BY month) SELECT month, sales, SUM(sales) OVER (ORDER BY month) AS running_total FROM monthly ORDER BY month;' },
];
