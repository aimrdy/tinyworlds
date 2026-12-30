// A project of its own:   node new-project.mjs <new or empty folder> ["<Name>"] [--port=5250] [--empty]
// It holds the three finished places. --empty: one small world of one's own instead (src/home), a ground with two plain houses to begin from; the finished ones come along in src to take from, and are not on the plank.
import { cpSync, existsSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, join, relative, resolve } from 'node:path';
import { SKILL, STARTER, option, ported, read, stop, words } from './common.mjs';
const [folder, given] = words, to = folder && resolve(folder), port = option('port') ?? '5250', empty = process.argv.includes('--empty'); if (!to || !/^\d{4,5}$/.test(port) || (existsSync(to) && readdirSync(to).length)) stop('usage: node new-project.mjs <new or empty folder> ["<Name>"] [--port=5250] [--empty]');
const name = given ?? (empty ? basename(to) : 'Tiny Worlds'), slug = name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'tinyworlds', html = name.replace(/&/g, '&amp;').replace(/</g, '&lt;');
cpSync(STARTER, to, { recursive: true, filter: (f) => !/[\\/](node_modules|dist|shots)$/.test(f) }); writeFileSync(join(to, '.gitignore'), 'node_modules\ndist\nshots\n');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(join(d, f.name)) : [join(d, f.name)]));
for (const f of walk(to).filter((f) => /\.(m?js|json|html|md)$/.test(f))) {
  const a = read(f), rel = relative(to, f).replaceAll('\\', '/'); let b = ported(a, port);
  if (rel === 'package.json' || rel === 'package-lock.json') b = b.replaceAll('"name": "tinyworlds"', () => `"name": "${slug}"`); if (rel === 'index.html') b = b.replace('<title>Tiny Worlds</title>', () => `<title>${html}</title>`);
  if (a !== b) writeFileSync(f, b);
}
if (empty) {
  const list = join(to, 'src/places.js'); writeFileSync(list, read(list).split('\n').filter((l) => !/^import \{ ROOM as|^  \{ id: /.test(l)).join('\n'));
  execFileSync(process.execPath, [join(SKILL, 'scripts/new-world.mjs'), 'home', name, `--project=${to}`]);
  writeFileSync(join(to, 'README.md'), `# ${name}\n\nA drawn place, made with the skill [tinyworlds](https://github.com/aimrdy/tinyworlds). \`npm run dev\`: http://localhost:${port}. \`npm run build\` makes the finished page in \`dist\`.\n\nWhat this place is stands in \`src/home\`: \`place.js\` (where things stand, sun and light), \`town.js\` (what stands there), \`ground\` and one folder for each house. Everything else in \`src\` is the engine and the finished places, to take from.\n`);
}
console.log(`${to}\nnext, in that folder: npm install, npm run dev, then open http://localhost:${port}/`);
