// input.js — one input surface for mouse, touch and keyboard. One job:
// translate raw browser events into game coordinates and game actions,
// and keep the cursor honest about what a hotspot will do.
import { VIEW_W, VIEW_H, HOTSPOTS } from './config.js';

export class InputManager {
  constructor(canvas, world, audio) {
    this.canvas = canvas;
    this.world = world;
    this.audio = audio;
    this.pointer = { x: VIEW_W / 2, y: VIEW_H / 2, inside: false };
    this.attach();
  }

  // Convert a client point to the 1280x720 view space the game draws in.
  toView(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * VIEW_W,
      y: ((clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  attach() {
    this.canvas.addEventListener('pointermove', (e) => {
      const p = this.toView(e.clientX, e.clientY);
      this.pointer.x = p.x;
      this.pointer.y = p.y;
      this.pointer.inside = true;
      this.updateHover();
    });
    this.canvas.addEventListener('pointerleave', () => {
      this.pointer.inside = false;
      this.world.hovered = null;
      this.canvas.style.cursor = 'default';
    });
    this.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.audio.ensure();
      const p = this.toView(e.clientX, e.clientY);
      // The mute button lives in the HUD's top-right corner.
      if (p.x >= 1156 && p.x <= 1256 && p.y >= 10 && p.y <= 36) {
        this.audio.toggleMute();
        return;
      }
      this.world.clickAt(p.x, p.y);
    });
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  // The cursor names the answer: a hand over anything usable, the
  // default arrow over empty water and sky.
  updateHover() {
    if (this.world.screen !== 'play' || this.world.dialogue.open) {
      this.canvas.style.cursor = this.world.dialogue.open ? 'pointer' : 'default';
      this.world.hovered = null;
      return;
    }
    const h = this.world.hotspotAt(this.pointer.x, this.pointer.y);
    this.world.hovered = h;
    this.canvas.style.cursor = h ? 'pointer' : 'default';
  }

  onKey(e) {
    const w = this.world;
    if (e.key === 'm' || e.key === 'M') {
      this.audio.ensure();
      this.audio.toggleMute();
      return;
    }
    if (e.key === 'Escape') {
      if (w.dialogue.open) w.dialogue.close();
      return;
    }
    if (w.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.audio.ensure();
      w.startGame();
      return;
    }
    if ((w.screen === 'won' || w.screen === 'lost') && (e.key === 'Enter' || e.key === ' ' || e.key === 'r' || e.key === 'R')) {
      e.preventDefault();
      w.reset();
      return;
    }
    if (w.screen !== 'play') return;
    if (w.dialogue.open) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        w.dialogue.advance();
      }
      return;
    }
    if (e.key === '1') {
      w.inventory.select(0);
      this.audio.click();
      return;
    }
    if (e.key === '2') {
      w.inventory.select(1);
      this.audio.click();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      this.cycleHotspot(e.shiftKey ? -1 : 1);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const h = w.hovered || this.firstHotspot();
      if (h) {
        w.walkTo(h.x, 528);
        w.activate(h);
      }
    }
  }

  firstHotspot() {
    return this.world.screen === 'play' ? this.world.hotspotAt(this.pointer.x, this.pointer.y) : null;
  }

  cycleHotspot(dir) {
    const spots = this.world.screen === 'play' ? this.hotspotList() : [];
    if (spots.length === 0) return;
    const current = spots.indexOf(this.world.hovered);
    const next = spots[(current + dir + spots.length) % spots.length];
    this.world.hovered = next;
    this.pointer.x = next.x;
    this.pointer.y = next.y;
    this.canvas.style.cursor = 'pointer';
    this.audio.click();
  }

  hotspotList() {
    // The same hotspot order the scene draws, so Tab walks the market
    // left to right, lanterns first, then chest, boat and cat.
    return HOTSPOTS;
  }
}
