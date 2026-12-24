// Runs player code on real Lua 5.4 (wasmoon). Every run gets a fresh Lua.
const HARNESS = `
local out, emit = {}, __emit
__emit = nil
local size = 0
function print(...)
  local t = table.pack(...)
  for i = 1, t.n do t[i] = tostring(t[i]) end
  local s = table.concat(t, '\\t')
  size = size + #s + 1
  if size > 20000 then error('Too much printed. Is a loop running forever?', 0) end
  emit('out', s)
end
local function show(v, d)
  if type(v) == 'string' then return '"' .. v .. '"' end
  if type(v) == 'number' and v == math.floor(v) and v < 1e15 and v > -1e15 then return string.format('%d', v) end
  if type(v) ~= 'table' or (d or 0) > 4 then return type(v) == 'function' and 'a function' or tostring(v) end
  local parts, n = {}, #v
  for i = 1, n do parts[i] = show(v[i], (d or 0) + 1) end
  local names = {}
  for k in pairs(v) do if not (math.type(k) == 'integer' and k >= 1 and k <= n) then names[#names + 1] = k end end
  table.sort(names, function(a, b) return tostring(a) < tostring(b) end)
  for _, k in ipairs(names) do parts[#parts + 1] = tostring(k) .. ' = ' .. show(v[k], (d or 0) + 1) end
  return '{' .. table.concat(parts, ', ') .. '}'
end
local function same(a, b)
  if type(a) == 'number' and type(b) == 'number' then return math.abs(a - b) < 1e-6 end
  if type(a) ~= 'table' or type(b) ~= 'table' then return a == b end
  for k, v in pairs(a) do if not same(v, b[k]) then return false end end
  for k in pairs(b) do if a[k] == nil then return false end end
  return true
end
local load, pcall, tostring = load, pcall, tostring
function __run(code)
  local f, why = load(code, '=line')
  if not f then return why end
  local ok, e = pcall(f)
  if not ok then return tostring(e) end
end
function __test(expr, wanted)
  local want = load('return ' .. wanted)()
  local f, why = load('return ' .. expr, '=test')
  if not f then f, why = load(expr, '=test') end
  if not f then return emit('test', '0', why, show(want)) end
  local ok, got = pcall(f)
  emit('test', ok and same(got, want) and '1' or '0', ok and show(got) or tostring(got), show(want))
end
`;
const tidy = e => e.replace(/line:(\d+): /g, 'On line $1: ').replace(/test:\d+: /g, '');
export const callLua = factory => async (code, given, tests) => {
  const lua = await factory.createEngine({ injectObjects: false });
  let out = '', now; const results = [];
  try {
    lua.global.set('__emit', (kind, a, b, c) => { if (kind === 'out') out += a + '\n'; else results.push([now, a === '1', tidy(b).slice(0, 300), c]); });
    lua.doStringSync(HARNESS);
    const [run, test] = ['__run', '__test'].map(k => lua.global.get(k));
    for (const k of ['__run', '__test']) lua.global.set(k, undefined);
    for (const [k, v] of Object.entries(given)) lua.global.set(k, v);
    const err = run(code);
    if (err) return { out, err: tidy(err), results };
    for (const [expr, want] of tests) { now = expr; test(expr, want); }
    return { out, results };
  } finally { lua.global.close(); }
};
