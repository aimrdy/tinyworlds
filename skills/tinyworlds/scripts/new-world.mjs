// A world of one's own in a project, beside the others on the plank:   node new-world.mjs <id> "<Name>" [--houses="id:Name,id:Name" | none] [--icon="<path in a square of 24>"] [--project=<folder>]
// It runs at once: a ground with paths, trees, a well and plain houses, two of them or those named. A draft to be replaced, see references/new-world.md.
import { cpSync, existsSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { SKILL, TEMPLATE, option, portOf, project, read, stop, words } from './common.mjs';
const [id, name] = words, dir = project(), to = join(dir, 'src', id ?? ''), list = join(dir, 'src/places.js'), icon = option('icon') ?? 'M12 2.500 14.800 8.800l6.700.7-5 4.600 1.400 6.700L12 17.400l-5.900 3.400 1.400-6.700-5-4.600 6.700-.7z';
if (!/^[a-z][a-z0-9]*$/.test(id ?? '') || !name) stop('usage: node new-world.mjs <id, small letters> "<Name>" [--icon="<path>"] [--project=<folder>]'); if (!/^[\d\s.,a-z-]+$/i.test(icon)) stop('--icon: the d of an svg path, in a square of 24');
const wish = option('houses'), named = wish === undefined ? null : wish === 'none' ? [] : wish.split(',').map((s) => s.split(':').map((q) => q.trim())), ids = (named ?? []).map(([h]) => h);
if (named && (named.length > 7 || new Set(ids).size < ids.length || named.some(([h, n]) => !/^[a-z][a-z0-9]*$/.test(h) || !n || h === 'ground'))) stop('--houses="hut:The Hut,shed:The Shed", at most seven, each id once in small letters (not "ground"); or --houses=none');
// a loose ring round the middle, open to the front corner where the first view stands; every one looks to the middle, none quite
const ring = named?.map(([h, n], i) => { const a = Math.PI / 4 + 0.95 + (named.length < 2 ? 0.5 : i / (named.length - 1)) * 4.38, r = 6.4 + 0.25 * Math.sin(i * 2.4), t = a + Math.PI + 0.22 * Math.sin(i * 1.7 + 0.6), f = (v) => v.toFixed(2); return [h, n, [f(7.14 + r * Math.sin(a)), f(7.4 + r * Math.cos(a)), f(Math.atan2(Math.sin(t), Math.cos(t)))].join(',')]; });
const text = read(list); if (existsSync(to) || new RegExp(`id: '${id}'`).test(text)) stop(`${id} is there already`); if (!text.includes('// [places]') || !text.includes('// [imports]')) stop('src/places.js has lost its marks // [imports] and // [places]: put them back, below the imports and at the end of the list');
cpSync(join(TEMPLATE, 'world'), to, { recursive: true }); for (const f of readdirSync(to).filter((f) => f.endsWith('.js'))) writeFileSync(join(to, f), read(join(to, f)).replaceAll('__NAME__', () => name));
const Own = `${id.toUpperCase()}_ROOM`, quoted = name.replace(/[\\']/g, '\\$&');
writeFileSync(list, text.replace('// [imports]', () => `import { ROOM as ${Own} } from './${id}/place.js';\n// [imports]`).replace('// [places]', () => `{ id: '${id}', name: '${quoted}', icon: '${icon}', room: ${Own}, load: () => import('./${id}/town.js') },\n  // [places]`));
for (const [h, n, at] of ring ?? [['hut', 'The First House', '4.6,3.6,0.3'], ['shed', 'The Second House', '12.0,5.0,-0.75']]) execFileSync(process.execPath, [join(SKILL, 'scripts/new-building.mjs'), h, n, `--at=${at}`, `--world=${id}`, `--project=${dir}`]);
console.log(`${to}\nopen: http://localhost:${portOf(dir)}/?place=${id}\nlook: PAGE="http://localhost:${portOf(dir)}/?place=${id}" node tools/look.mjs 0:\nnext: references/new-world.md, "Make it one's own"`);
