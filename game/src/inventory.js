// inventory.js — Nara's bag. One job: hold the two story objects, know
// which one is selected, and draw the strip at the bottom of the screen.
import { ITEMS, PALETTE } from './config.js';

export class Inventory {
  constructor() {
    this.items = [];
    this.selected = 0;
  }

  add(itemId) {
    if (this.items.some((it) => it.id === itemId)) return false;
    const def = ITEMS[itemId];
    if (!def) return false;
    this.items.push({ ...def });
    this.selected = this.items.length - 1;
    return true;
  }

  has(itemId) {
    return this.items.some((it) => it.id === itemId);
  }

  select(index) {
    if (index >= 0 && index < this.items.length) this.selected = index;
  }

  get selectedItem() {
    return this.items[this.selected] || null;
  }

  // The strip's geometry, shared with the renderer and the input handler.
  stripRect() {
    return { x: 0, y: 664, w: 1280, h: 56 };
  }

  slotRect(index) {
    return { x: 150 + index * 64, y: 672, w: 52, h: 40 };
  }

  // The small golden key icon, drawn with canvas paths.
  static drawKeyIcon(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#ffd166';
    ctx.fillStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(16, 0);
    ctx.lineTo(16, 7);
    ctx.moveTo(11, 0);
    ctx.lineTo(11, 5);
    ctx.stroke();
    ctx.restore();
  }

  // The moon-oil bottle: a teal flask with a glowing crescent.
  static drawOilIcon(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#2ec4b6';
    ctx.beginPath();
    ctx.moveTo(-4, -12);
    ctx.lineTo(4, -12);
    ctx.lineTo(4, -6);
    ctx.lineTo(9, 2);
    ctx.lineTo(9, 10);
    ctx.lineTo(-9, 10);
    ctx.lineTo(-9, 2);
    ctx.lineTo(-4, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.arc(1, 4, 4, 0.6, Math.PI * 2 - 0.6);
    ctx.arc(3, 4, 3.2, Math.PI * 2 - 0.6, 0.6, true);
    ctx.fill();
    ctx.restore();
  }

  static drawItemIcon(ctx, itemId, x, y, scale = 1) {
    if (itemId === 'kunci') Inventory.drawKeyIcon(ctx, x, y, scale);
    else if (itemId === 'minyak') Inventory.drawOilIcon(ctx, x, y, scale);
  }

  draw(ctx) {
    const strip = this.stripRect();
    ctx.fillStyle = 'rgba(10, 6, 26, 0.82)';
    ctx.fillRect(strip.x, strip.y, strip.w, strip.h);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(strip.x, strip.y, strip.w, 2);
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText('TAS NARA', 24, strip.y + 30);
    for (let slot = 0; slot < 2; slot++) {
      const r = this.slotRect(slot);
      ctx.strokeStyle = slot === this.selected && this.items[slot] ? PALETTE.gold : 'rgba(255, 209, 102, 0.4)';
      ctx.lineWidth = slot === this.selected && this.items[slot] ? 3 : 1.5;
      ctx.setLineDash(this.items[slot] ? [] : [5, 5]);
      ctx.strokeRect(r.x, r.y, r.w, r.h);
      ctx.setLineDash([]);
      if (this.items[slot]) {
        Inventory.drawItemIcon(ctx, this.items[slot].id, r.x + r.w / 2, r.y + r.h / 2, 1.1);
      }
    }
    const selected = this.selectedItem;
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(selected ? selected.name : 'Tas masih kosong — bicara dengan Moci.', 300, strip.y + 30);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = PALETTE.muted;
    ctx.textAlign = 'right';
    ctx.fillText('Klik / Enter: pakai   •   1-2: pilih benda   •   M: suara', 1256, strip.y + 30);
    ctx.textAlign = 'left';
  }
}
