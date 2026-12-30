// The two planks on the picture: below the three ways to go about, at the top left the places one can go to. Each has its key; nothing else is written on the picture, and what one can do in each way stands in README.md.
import { PLACES, go, here } from './places.js';
// a plate of brass lies under the button that is chosen, as wide as that button
function plank(el) { const plate = document.createElement('i'); el.prepend(plate); const lay = () => { const b = el.querySelector('[aria-pressed=true]'); if (!b) return; plate.style.width = `${b.offsetWidth}px`; plate.style.transform = `translateX(${b.offsetLeft}px)`; }; new ResizeObserver(lay).observe(el); document.fonts?.ready.then(lay); return lay; }
export function createBar(eye) {
  const bar = document.getElementById('bar'), keys = [...bar.querySelectorAll('button')], lay = plank(bar), show = (mode) => { for (const b of keys) b.setAttribute('aria-pressed', b.dataset.mode === mode); lay(); };
  for (const b of keys) b.addEventListener('click', () => { b.blur(); eye.change(b.dataset.mode); }); eye.tell(show); show(eye.mode);
  const nav = document.getElementById('places'); if (PLACES.length < 2) return nav.remove();
  for (const p of PLACES) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p.icon}"/></svg>${p.name}`; b.setAttribute('aria-pressed', p === here); b.addEventListener('click', () => { b.blur(); go(p.id); }); nav.append(b); }
  const k = document.createElement('kbd'); k.textContent = 'P'; nav.append(k); plank(nav)();
  // the next place: the mouse may be held, so there is a key for it too
  addEventListener('keydown', (e) => { if (e.code === 'KeyP' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) go(PLACES[(PLACES.indexOf(here) + 1) % PLACES.length].id); });
}
