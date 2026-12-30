// The values the shaders of the room share (time, light). In the group "render" they are written once for a whole picture and not again for every part.
import { renderGroup, uniform as one, uniformArray as many } from 'three/tsl';
export const uniform = (...a) => one(...a).setGroup(renderGroup), uniformArray = (...a) => many(...a).setGroup(renderGroup);
