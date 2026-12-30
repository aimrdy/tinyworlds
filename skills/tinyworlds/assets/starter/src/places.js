// The places one can go to, all in the same yard and with the same paint. Only the one that is chosen is loaded and built. To add one: a folder of its own with town.js (what stands there) and place.js (where, and what of the room is its own), and a line here. The plank at the top left (bar.js) offers all of them; with only one it is not there.
import { ROOM as WAR } from './war/place.js';
import { ROOM as CLINIC } from './clinic/place.js';
// [imports]
// id: as it stands in the address (?place=) and is remembered; icon: a path in a square of 24
export const PLACES = [
  { id: 'village', name: 'Village', icon: 'M12 2.500 22 11.200l-1.500 1.700L12 5.600l-8.500 7.300L2 11.200zM5 13.400l7-6 7 6V21h-4.800v-5.600H9.800V21H5z', load: () => import('./town.js') },
  { id: 'war', name: 'Battlefield', icon: 'M3 2.500l4.200.8 6 6.300-2.300 2.300-6.300-6zM21 2.500l-.8 4.200-9.800 9.700 1.500 1.500-1.300 1.300-2-2L5.300 20.500 3.500 18.700l3.300-3.300-2-2 1.300-1.300 1.500 1.500 9.200-10.300zM14.400 13.200l1.700 1.700 1.500-1.500 1.300 1.300-2 2 3.600 3.500-1.800 1.800-3.500-3.500-2 2-1.300-1.300 1.500-1.500-1.500-1.600z', room: WAR, load: () => import('./war/town.js') },
  { id: 'clinic', name: 'Dragon Hospital', icon: 'M12 21C5.500 16.500 2 12.800 2 8.700 2 5.700 4.300 3.500 7.100 3.500c2 0 3.800 1.100 4.900 2.900 1.100-1.800 2.900-2.900 4.900-2.900C19.700 3.500 22 5.700 22 8.700c0 4.100-3.500 7.800-10 12.300zM10.700 8.200v2.500H8.200v2.600h2.500v2.500h2.600v-2.500h2.500v-2.600h-2.500V8.200z', room: CLINIC, load: () => import('./clinic/town.js') },
  // [places]
];
const KEY = 'tinyworlds.place', kept = () => { try { return localStorage.getItem(KEY); } catch { return null; } }, asked = new URLSearchParams(location.search).get('place');
export const here = PLACES.find((p) => p.id === asked) ?? PLACES.find((p) => p.id === kept()) ?? PLACES[0];
// to another place: the page begins anew, so nothing of the one before is left in the memory of the graphics card
export function go(id) { if (id === here.id) return; try { localStorage.setItem(KEY, id); } catch { /* then the address has to say it */ } const p = PLACES.find((q) => q.id === id), sign = document.getElementById('load'); sign.querySelector('b').textContent = p.name; sign.querySelector('path').setAttribute('d', p.icon); document.exitPointerLock?.(); document.body.classList.add('leaving'); const u = new URL(location.href); if (u.searchParams.has('place')) u.searchParams.set('place', id); setTimeout(() => { u.href === location.href ? location.reload() : location.assign(u); }, 420); }
