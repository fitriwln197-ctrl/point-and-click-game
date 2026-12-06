// main.js — the bootstrap. One job: size the canvas, run the fixed
// timestep loop, and wire audio, input, world and renderer together.
import { VIEW_W, VIEW_H } from './config.js';
import { AudioEngine } from './audio.js';
import { InputManager } from './input.js';
import { World } from './world.js';
import { drawScene } from './render.js';
import { applyShotParams } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const audio = new AudioEngine();
const world = new World(1);
world.onEvent = (event) => {
  if (event === 'click') audio.click();
  else if (event === 'pickup') audio.pickup();
  else if (event === 'unlock') audio.unlock();
  else if (event === 'flame') audio.flame();
  else if (event === 'meow') audio.meow();
  else if (event === 'win') audio.win();
  else if (event === 'lose') audio.lose();
};

const params = new URLSearchParams(window.location.search);
applyShotParams(world, params);

new InputManager(canvas, world, audio);

// A handle for automated play-testing: state assertions read this.
window.__game = { world, audio };

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(VIEW_W * dpr);
  canvas.height = Math.round(VIEW_H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Fixed timestep: the simulation advances in 60 Hz steps, the render
// follows the animation frame, so the game plays the same on any display.
const STEP = 1 / 60;
let last = performance.now();
let accumulator = 0;

function frame(now) {
  const frameTime = Math.min((now - last) / 1000, 0.25);
  last = now;
  accumulator += frameTime;
  while (accumulator >= STEP) {
    world.update(STEP);
    accumulator -= STEP;
  }
  world.audioMuted = audio.muted;
  drawScene(ctx, world, now / 1000);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
