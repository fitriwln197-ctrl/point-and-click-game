// dialogue.js — the conversation box. One job: hold a queue of spoken
// lines, show one at a time, and remember that a line was shown.
export class DialogueBox {
  constructor() {
    this.queue = [];
    this.current = null;
    this.open = false;
  }

  // Replace whatever is showing with a fresh queue of lines.
  say(lines) {
    this.queue = lines.slice();
    this.current = this.queue.shift() || null;
    this.open = this.current !== null;
  }

  // Advance to the next line; returns true while a line is still showing.
  advance() {
    if (!this.open) return false;
    this.current = this.queue.shift() || null;
    if (!this.current) this.open = false;
    return this.open;
  }

  close() {
    this.queue = [];
    this.current = null;
    this.open = false;
  }

  // The box the renderer draws, in view coordinates.
  boxRect() {
    return { x: 90, y: 486, w: 740, h: 162 };
  }

  // True when a click at (x, y) lands on the dialogue box.
  hit(x, y) {
    const b = this.boxRect();
    return this.open && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  }
}
