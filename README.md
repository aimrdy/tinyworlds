# tinyworlds

A Claude Code skill for painted 3D places you can walk through, fly over and look down on. Every surface is laid on in single brush strokes, and everything is made in code: no model files, no textures to download. Say what you want, and Claude builds it, looks at it from every side and fixes what is wrong.

![The village: houses round a fountain, a windmill, a purple tower and a pond](https://raw.githubusercontent.com/aimrdy/tinyworlds/media/village.webp)

It comes with three finished places, and a selector to change between them:

- **Village**: a tavern, a smithy, a bakery, a mill, an astrologer's tower and a painted wagon round a fountain. Come close and a house opens up; on foot you go in by the door
- **Battlefield**: two iron giants fight in the mud between two trenches
- **Dragon Hospital**: one patient sneezes fire, one will not let go of a tooth, one has a wing in plaster

**Y** walks, **U** flies, **K** looks from above, **P** goes to the next place, **F9** fills the screen. W A S D to move, the mouse looks about, Esc lets go of it. It runs in the browser with WebGPU and Three.js.

![The battlefield: a red and a blue giant between two trenches](https://raw.githubusercontent.com/aimrdy/tinyworlds/media/war.webp)

![The dragon hospital: patients in the court below snowy peaks](https://raw.githubusercontent.com/aimrdy/tinyworlds/media/clinic.webp)

## Install

The easy way: give Claude Code (or another agent) this link and say "install this skill".

```
https://github.com/aimrdy/tinyworlds
```

By hand: copy the folder `skills/tinyworlds` into `~/.claude/skills/`.

As a plugin, typed into Claude Code:

```
/plugin marketplace add aimrdy/tinyworlds
/plugin install tinyworlds@tinyworlds
```

## Use

Just ask:

- "Set up tiny worlds"
- "Add a fourth place: a harbour in the snow where the boats have just come in"
- "Put a bookshop next to the bakery, with a cat in the window"

## Your own world

Ask for it ("a night market on a frozen lake"), or put down the first draft yourself, inside your project:

```
node <skill folder>/scripts/new-world.mjs market "Night Market"
```

It stands beside the three others at once, with a ground, paths, trees and two plain houses you can walk into. From there Claude makes it yours: another ground, other houses, people who are busy with something, the sun where you want it. If you want nothing but your own world, start the project with `--empty`.

## Without an agent

Want to look first? Clone this repository, then:

```
node skills/tinyworlds/scripts/new-project.mjs my-worlds
cd my-worlds
npm install
npm run dev
```

and open http://localhost:5250. A place takes 10 to 40 seconds to build when you open it, longer on a busy computer.

## You need

- [Node](https://nodejs.org) 22.15 or newer
- Chrome or Edge with WebGPU, and a graphics card made for games

Tested on Windows. It should run on macOS and Linux too; if something breaks, please open an issue.

## License

[MIT](LICENSE). What you make with it is yours. The font Alegreya is under the [SIL Open Font License](skills/tinyworlds/assets/starter/src/font/LICENSE.txt).
