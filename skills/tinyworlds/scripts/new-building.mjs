// A small house that already runs (one room, a door, somebody in it):   node new-building.mjs <id> "<Name>" [--world=<id>] [--at=x,z,turn] [--project=<folder>]
// world: in which one, a folder in src made by new-world.mjs; with only one of them it is found by itself. at: in the room, -3.2 to 17.5; turn 0 looks to +z. In the village it says what to enter by hand.
import { cpSync, existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { TEMPLATE, option, project, read, stop, words, worlds } from './common.mjs';
const [id, name] = words; if (!/^[a-z][a-z0-9]*$/.test(id ?? '') || !name) stop('usage: node new-building.mjs <id, small letters> "<Name>" [--world=<id>] [--at=x,z,turn]');
const dir = project(), own = worlds(dir), world = option('world') ?? (own.length === 1 ? own[0] : null); if (!world) stop(`Which world? --world=${[...own, 'village'].join(' or --world=')}`); if (world !== 'village' && !own.includes(world)) stop(`${world} takes no houses by itself. Those that do: ${[...own, 'village'].join(', ')}. Another one: new-world.mjs`);
const village = world === 'village', home = village ? join(dir, 'src') : join(dir, 'src', world), to = join(home, id), at = (option('at') ?? '7.1,3.4,0').split(',').map(Number), [x, z, turn = 0] = at, Fn = id[0].toUpperCase() + id.slice(1), quoted = name.replace(/[\\']/g, '\\$&'), seed = 1000 + [...world + id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9000, 7);
if (existsSync(to)) stop(`${to} is there already`); if (at.length < 2 || ![x, z, turn].every(Number.isFinite)) stop('--at=x,z,turn: three numbers');
cpSync(join(TEMPLATE, 'building'), to, { recursive: true }); for (const f of readdirSync(to)) writeFileSync(join(to, f), read(join(to, f)).replaceAll('__UP__', village ? '../' : '../../').replaceAll('__NAME__', () => name.replaceAll('\n', ' ')).replaceAll('__FN__', Fn).replaceAll('__SEED__', String(seed)));
if (!village) {
  const place = join(home, 'place.js'), town = join(home, 'town.js');
  writeFileSync(place, read(place).replace('// [houses]', () => `${id}: { x: ${x}, z: ${z}, turn: ${turn}, r: 2.2, door: -0.85 /* where its door is, in its own measure: the path begins there */ },\n  // [houses]`));
  writeFileSync(town, read(town).replace('// [imports]', () => `import { create${Fn} } from './${id}/index.js';\n// [imports]`).replace('// [town]', () => `house('${quoted}', create${Fn}, HOUSES.${id}),\n  // [town]`));
  console.log(`${to}\nstands at ${x}, ${z} in ${world}. Next: look at it (tools/look.mjs), then references/new-world.md, "A house"`);
} else console.log(`${to}\nTo enter by hand:\n1. src/room/place.js: a constant with x, z, turn, and a ball for it in MIDDLES\n2. src/town.js: import { create${Fn} } from './${id}/index.js'; and place('${quoted}', create${Fn}, <constant>, 12, 2.6) in TOWN, before the meadow\n3. src/wild/shape.js: its ground in CUTS, so the meadow makes room; a path to its door in PATHS (src/wild/ground.js)`);
