// particles.js — pooled particles, floating score text, fireflies and
// trauma-based screen shake. One job: make every action feel alive
// without allocating anything in the hot loop.
import { VIEW_W, VIEW_H } from './config.js';

// A tiny deterministic RNG so ?shot= screenshots are stable.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MAX_PARTICLES = 240;
const MAX_FLOATS = 24;

export class ParticleSystem {
  constructor(seed = 1) {
    this.rng = mulberry32(seed);
    this.particles = [];
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({ alive: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 2, color: '#ffd166', gravity: 0 });
    }
    this.floats = [];
    for (let i = 0; i < MAX_FLOATS; i++) {
      this.floats.push({ alive: false, x: 0, y: 0, life: 0, text: '', color: '#fff8e7', size: 22 });
    }
    this.trauma = 0;
    this.fireflies = [];
    for (let i = 0; i < 26; i++) {
      this.fireflies.push({
        x: this.rng() * VIEW_W,
        y: 300 + this.rng() * 260,
        phase: this.rng() * Math.PI * 2,
        speed: 0.3 + this.rng() * 0.7,
        size: 1.5 + this.rng() * 2,
      });
    }
  }

  burst(x, y, color, count = 26, power = 160) {
    let spawned = 0;
    for (const p of this.particles) {
      if (spawned >= count) break;
      if (p.alive) continue;
      const angle = this.rng() * Math.PI * 2;
      const speed = power * (0.35 + this.rng() * 0.65);
      p.alive = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - 60;
      p.maxLife = 0.6 + this.rng() * 0.7;
      p.life = p.maxLife;
      p.size = 2 + this.rng() * 3.5;
      p.color = color;
      p.gravity = 220;
      spawned++;
    }
  }

  floatText(x, y, text, color = '#fff8e7', size = 24) {
    for (const f of this.floats) {
      if (f.alive) continue;
      f.alive = true;
      f.x = x;
      f.y = y;
      f.life = 1.4;
      f.text = text;
      f.color = color;
      f.size = size;
      return;
    }
  }

  addShake(amount) {
    this.trauma = Math.min(1, this.trauma + amount);
  }

  shakeOffset() {
    const t = this.trauma * this.trauma;
    return { x: (Math.random() * 2 - 1) * 10 * t, y: (Math.random() * 2 - 1) * 8 * t };
  }

  update(dt, frozen = false) {
    this.trauma = Math.max(0, this.trauma - dt * 1.6);
    for (const p of this.particles) {
      if (!p.alive) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.alive = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (const f of this.floats) {
      if (!f.alive) continue;
      f.life -= dt;
      f.y -= 34 * dt;
      if (f.life <= 0) f.alive = false;
    }
    if (!frozen) {
      for (const fly of this.fireflies) {
        fly.phase += dt * fly.speed;
        fly.x += Math.sin(fly.phase * 0.7) * 12 * dt;
        fly.y += Math.cos(fly.phase * 0.5) * 8 * dt;
        if (fly.x < 0) fly.x = VIEW_W;
        if (fly.x > VIEW_W) fly.x = 0;
      }
    }
  }

  drawFireflies(ctx, time) {
    for (const fly of this.fireflies) {
      const glow = 0.35 + 0.4 * Math.abs(Math.sin(time * 1.4 + fly.phase));
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#ffe9a3';
      ctx.beginPath();
      ctx.arc(fly.x, fly.y, fly.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  draw(ctx) {
    for (const p of this.particles) {
      if (!p.alive) continue;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const f of this.floats) {
      if (!f.alive) continue;
      ctx.globalAlpha = Math.min(1, f.life);
      ctx.font = `bold ${f.size}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = f.color;
      ctx.shadowColor = f.color;
      ctx.shadowBlur = 12;
      ctx.fillText(f.text, f.x, f.y);
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  }
}
