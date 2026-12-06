// shots.js — deterministic screenshot hooks. One job: turn a ?shot=
// query into a fixed, readable game state so every screenshot shows
// exactly what the maker meant it to show.
import { LINES } from './config.js';
import { ParticleSystem } from './particles.js';

// ?shot=start     the title screen over the night market
// ?shot=play      mid-game: key + oil in the bag, one lantern lit,
//                 Moci mid-sentence, Nara standing clear of the box
// ?shot=dialogue  Moci's first hint, key already in the bag
// ?shot=end       the dawn-broken win screen
// ?seed=N         the ambient RNG seed (default 1)
export function applyShotParams(world, params) {
  const shot = params.get('shot');
  const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
  if (!shot) return null;
  world.frozen = true;
  world.particles = new ParticleSystem(seed);
  if (shot === 'start') {
    world.screen = 'title';
    return 'start';
  }
  if (shot === 'play') {
    world.screen = 'play';
    world.metMoci = true;
    world.hasKey = true;
    world.chestOpen = true;
    world.hasOil = true;
    world.inventory.add('kunci');
    world.inventory.add('minyak');
    world.lanterns[0] = true;
    world.litCount = 1;
    world.score = 250;
    world.combo = 1;
    world.comboTimer = 6;
    world.timeLeft = 192;
    world.nara.x = 1060;
    world.nara.tx = 1060;
    world.nara.facing = -1;
    world.dialogue.say(LINES.mociAfterChest);
    world.particles.burst(200, 330, '#ffcf5c', 20, 120);
    return 'play';
  }
  if (shot === 'dialogue') {
    world.screen = 'play';
    world.metMoci = true;
    world.hasKey = true;
    world.inventory.add('kunci');
    world.score = 60;
    world.timeLeft = 228;
    world.nara.x = 560;
    world.nara.tx = 560;
    world.nara.facing = 1;
    world.dialogue.say(LINES.mociFirst);
    return 'dialogue';
  }
  if (shot === 'end') {
    world.screen = 'won';
    world.lanterns = [true, true, true];
    world.litCount = 3;
    world.metMoci = true;
    world.hasKey = true;
    world.chestOpen = true;
    world.hasOil = true;
    world.inventory.add('kunci');
    world.inventory.add('minyak');
    world.score = 620;
    world.timeLeft = 96;
    world.nara.x = 640;
    world.nara.tx = 640;
    return 'end';
  }
  return null;
}
