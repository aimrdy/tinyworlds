import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
export const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..'), STARTER = join(SKILL, 'assets/starter'), TEMPLATE = join(SKILL, 'assets/template');
export const words = process.argv.slice(2).filter((a) => !a.startsWith('--')), option = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3), read = (f) => readFileSync(f, 'utf8'), stop = (why) => { console.error(why); process.exit(1); };
// the project: --project=..., else the folder this is run from or one above it
export function project() { for (let d = resolve(option('project') || '.'); ; d = dirname(d)) { if (existsSync(join(d, 'src/town.js')) && existsSync(join(d, 'src/ink/paint.js'))) return d; if (dirname(d) === d) break; } stop('No project with src/town.js here. Run this inside one or pass --project=<folder>.'); }
// a port only where it stands as one: 5250 is also part of a colour
export const ported = (text, port) => text.replace(/(localhost:|--port[ =]|\(port )\d{4,5}/gi, (_, a) => a + port);
// the worlds in a project that take houses by themselves: made by new-world.mjs
export const worlds = (dir) => readdirSync(join(dir, 'src')).filter((f) => { const p = join(dir, 'src', f, 'place.js'), t = join(dir, 'src', f, 'town.js'); return existsSync(p) && existsSync(t) && read(p).includes('// [houses]') && read(t).includes('// [town]') && read(t).includes('// [imports]'); });
export const portOf = (dir) => /--port[ =](\d+)/.exec(read(join(dir, 'package.json')))?.[1] ?? '5173';
