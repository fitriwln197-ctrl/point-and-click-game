// world.js — the game's brain. One job: own the state (title / play /
// won / lost), Nara's walk, the three-step story puzzle chain, the NPC
// who remembers, the dawn timer and the score with its combo.
import { GAME, HOTSPOTS, LINES } from './config.js';
import { DialogueBox } from './dialogue.js';
import { Inventory } from './inventory.js';
import { ParticleSystem } from './particles.js';

export class World {
  constructor(seed = 1) {
    this.screen = 'title';
    this.time = 0;
    this.timeLeft = GAME.dawnSeconds;
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.litCount = 0;
    this.lanterns = [false, false, false];
    this.metMoci = false;
    this.hasKey = false;
    this.chestOpen = false;
    this.hasOil = false;
    this.gustTimer = 18;
    this.gust = 0;
    this.nara = { x: 640, y: 528, tx: 640, moving: false, facing: 1, bob: 0 };
    this.hovered = null;
    this.dialogue = new DialogueBox();
    this.inventory = new Inventory();
    this.particles = new ParticleSystem(seed);
    this.frozen = false;
    this.onEvent = null;
  }

  reset() {
    const seed = 1;
    const fresh = new World(seed);
    for (const key of Object.keys(fresh)) this[key] = fresh[key];
    this.screen = 'play';
  }

  startGame() {
    this.screen = 'play';
    this.timeLeft = GAME.dawnSeconds;
  }

  // The combo window shrinks as more lanterns burn: later lights are
  // worth more but demand quicker hands.
  comboWindow() {
    return Math.max(4, GAME.comboWindowSeconds - this.litCount * GAME.comboWindowShrink);
  }

  addScore(points, x, y) {
    this.score += points;
    this.particles.floatText(x, y, `+${points}`, '#ffd166', points >= 200 ? 30 : 24);
  }

  // Nara walks toward a target point on the pier; arrival is instant
  // for clicks on the boat (she leans over the water instead).
  walkTo(x, y) {
    this.nara.tx = Math.max(90, Math.min(1190, x));
    this.nara.moving = true;
    this.nara.facing = this.nara.tx >= this.nara.x ? 1 : -1;
  }

  update(dt) {
    if (this.screen !== 'play' || this.frozen) {
      this.particles.update(dt, true);
      return;
    }
    this.time += dt;
    this.timeLeft -= dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    this.gustTimer -= dt;
    if (this.gustTimer <= 0) {
      this.gustTimer = 20 + Math.random() * 10;
      this.gust = 1;
    }
    if (this.gust > 0) this.gust = Math.max(0, this.gust - dt * 0.8);
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.screen = 'lost';
      if (this.onEvent) this.onEvent('lose');
      return;
    }
    const n = this.nara;
    if (n.moving) {
      const dx = n.tx - n.x;
      const step = GAME.walkSpeed * dt;
      if (Math.abs(dx) <= step) {
        n.x = n.tx;
        n.moving = false;
      } else {
        n.x += Math.sign(dx) * step;
        n.bob += dt * 10;
      }
    }
    this.particles.update(dt, false);
  }

  hotspotAt(x, y) {
    if (this.screen !== 'play') return null;
    let best = null;
    let bestD = Infinity;
    for (const h of HOTSPOTS) {
      const d = Math.hypot(x - h.x, y - h.y);
      if (d <= h.r && d < bestD) {
        best = h;
        bestD = d;
      }
    }
    return best;
  }

  // The one entry point for a click/tap on the scene.
  clickAt(x, y) {
    if (this.screen === 'title') {
      this.startGame();
      if (this.onEvent) this.onEvent('click');
      return;
    }
    if (this.screen === 'won' || this.screen === 'lost') {
      if (this.onEvent) this.onEvent('click');
      this.reset();
      return;
    }
    if (this.dialogue.open) {
      if (this.dialogue.hit(x, y)) {
        this.dialogue.advance();
        if (this.onEvent) this.onEvent('click');
      }
      return;
    }
    const h = this.hotspotAt(x, y);
    if (!h) {
      this.walkTo(x, 528);
      return;
    }
    this.walkTo(h.x, 528);
    this.activate(h);
  }

  activate(h) {
    if (h.kind === 'moci') return this.talkToMoci();
    if (h.kind === 'boat') return this.useBoat();
    if (h.kind === 'chest') return this.useChest();
    if (h.kind === 'lantern') return this.useLantern(h.index);
    return null;
  }

  talkToMoci() {
    if (this.onEvent) this.onEvent('meow');
    if (!this.metMoci) {
      this.metMoci = true;
      this.addScore(GAME.scoreTalk, 762, 450);
      this.dialogue.say(LINES.mociFirst);
    } else if (this.hasOil) {
      this.dialogue.say(LINES.mociAfterChest);
    } else if (this.hasKey) {
      this.dialogue.say(LINES.mociAfterKey);
    } else if (this.litCount > 0) {
      this.dialogue.say(LINES.mociAfterOneLantern);
    } else {
      this.dialogue.say(LINES.mociIdle);
    }
  }

  useBoat() {
    if (this.hasKey) {
      this.dialogue.say(LINES.boatEmpty);
      return;
    }
    if (!this.metMoci) {
      this.dialogue.say(LINES.needMoci);
      return;
    }
    this.hasKey = true;
    this.inventory.add('kunci');
    this.addScore(GAME.scoreKey, 945, 560);
    this.particles.burst(945, 590, '#ffd166', 22, 130);
    if (this.onEvent) this.onEvent('pickup');
    this.dialogue.say(LINES.gotKey);
  }

  useChest() {
    if (this.chestOpen) {
      this.dialogue.say(LINES.chestEmpty);
      return;
    }
    if (!this.hasKey) {
      this.dialogue.say(LINES.chestLocked);
      if (this.onEvent) this.onEvent('click');
      return;
    }
    this.chestOpen = true;
    this.hasOil = true;
    this.inventory.add('minyak');
    this.addScore(GAME.scoreChest, 420, 460);
    this.particles.burst(420, 490, '#2ec4b6', 26, 150);
    this.particles.addShake(0.35);
    if (this.onEvent) this.onEvent('unlock');
    this.dialogue.say(LINES.chestOpened);
  }

  useLantern(index) {
    if (this.lanterns[index]) {
      this.dialogue.say(LINES.lanternAlready);
      return;
    }
    if (!this.hasOil) {
      this.dialogue.say(LINES.lanternNoOil);
      return;
    }
    this.lanterns[index] = true;
    this.litCount++;
    this.combo = this.comboTimer > 0 ? this.combo + 1 : 1;
    this.comboTimer = this.comboWindow();
    const points = GAME.scoreLanternBase * this.combo;
    const h = HOTSPOTS[index];
    this.addScore(points, h.x, h.y - 70);
    this.timeLeft = Math.min(GAME.dawnSeconds, this.timeLeft + GAME.lanternBonusSeconds);
    this.particles.burst(h.x, h.y, '#ffcf5c', 34, 220);
    this.particles.burst(h.x, h.y, '#ff9a5a', 18, 140);
    this.particles.addShake(0.5);
    if (this.onEvent) this.onEvent('flame');
    if (this.litCount >= 3) {
      this.screen = 'won';
      if (this.onEvent) this.onEvent('win');
      return;
    }
    if (this.combo >= 2) {
      this.particles.floatText(h.x, h.y - 110, `KOMBO x${this.combo}!`, '#ff9a5a', 26);
    }
    this.dialogue.say(LINES.lanternLit);
  }
}
