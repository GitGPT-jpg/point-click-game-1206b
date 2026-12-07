// main.js — page wiring. One job: connect pointer, keyboard and buttons to
// the story, and keep the painted scene moving.

import { STAGE_W, STAGE_H, freshState, hotspotAt, hoverText, objectiveText, interact } from "./story.js";
import { drawScene } from "./scene.js";
import { renderInventory, toggleHeldItem } from "./inventory.js";
import { makeSoundBox } from "./audio.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const hoverLabel = document.getElementById("hover-label");
const speakerEl = document.getElementById("speaker");
const lineEl = document.getElementById("line");
const objectiveEl = document.getElementById("objective");
const slotsEl = document.getElementById("slots");
const titleCard = document.getElementById("title-card");
const endCard = document.getElementById("end-card");
const endStats = document.getElementById("end-stats");
const lookBtn = document.getElementById("btn-look");
const soundBtn = document.getElementById("btn-sound");

const sound = makeSoundBox();
const fx = { play: (name) => sound.play(name) };

let state = freshState();
let hovered = null;
let typeTimer = null;
let stepAt = 0;

const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

function say(speaker, line) {
  state.speaker = speaker;
  state.line = line;
  speakerEl.textContent = speaker;
  // Quick typewriter: fast enough to feel alive, never a wait.
  clearInterval(typeTimer);
  let shown = 0;
  lineEl.textContent = "";
  typeTimer = setInterval(() => {
    shown = Math.min(line.length, shown + 3);
    lineEl.textContent = line.slice(0, shown);
    if (shown >= line.length) clearInterval(typeTimer);
  }, 12);
}

function refreshChrome() {
  objectiveEl.textContent = objectiveText(state);
  renderInventory(state, slotsEl, (itemId) => {
    toggleHeldItem(state, itemId);
    sound.play("step");
    refreshChrome();
  });
  lookBtn.classList.toggle("active", state.lookMode);
  lookBtn.textContent = state.lookMode ? "Look: on" : "Look";
  soundBtn.textContent = sound.isEnabled() ? "Sound: on" : "Sound: off";
}

function stagePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
    clientX: event.clientX - rect.left,
    clientY: event.clientY - rect.top,
    rect,
  };
}

function moveHoverLabel(point, text) {
  if (!text) {
    hoverLabel.hidden = true;
    return;
  }
  hoverLabel.hidden = false;
  hoverLabel.textContent = text;
  hoverLabel.style.left = `${point.clientX}px`;
  hoverLabel.style.top = `${point.clientY}px`;
}

function walkTo(x, spot) {
  state.targetX = Math.max(120, Math.min(1150, x));
  state.pendingHotspot = spot || null;
  state.walking = Math.abs(state.targetX - state.maraX) > 4;
  state.facing = state.targetX >= state.maraX ? 1 : -1;
  if (!state.walking && spot) arriveAt(spot);
}

function arriveAt(spot) {
  state.pendingHotspot = null;
  const [speaker, line] = interact(state, spot, fx);
  say(speaker, line);
  refreshChrome();
  if (state.won) showEnd();
}

function showEnd() {
  const seconds = Math.max(1, Math.round((performance.now() - state.startedAt) / 1000));
  endStats.textContent = `The watch took ${seconds} seconds and ${state.clicks} decisions. Bram is already telling it taller.`;
  setTimeout(() => { endCard.hidden = false; }, 900);
}

canvas.addEventListener("pointermove", (event) => {
  const point = stagePoint(event);
  hovered = state.started && !state.won ? hotspotAt(state, point.x, point.y) : null;
  canvas.classList.toggle("hotspot-hover", Boolean(hovered));
  moveHoverLabel(point, hovered ? hoverText(state, hovered) : "");
});

canvas.addEventListener("pointerleave", () => {
  hovered = null;
  hoverLabel.hidden = true;
  canvas.classList.remove("hotspot-hover");
});

canvas.addEventListener("click", (event) => {
  if (!state.started || state.won) return;
  const point = stagePoint(event);
  const spot = hotspotAt(state, point.x, point.y);
  state.clicks += 1;
  if (spot) {
    walkTo(spot.walkX, spot);
  } else {
    walkTo(point.x, null);
    state.selectedItem = null;
    refreshChrome();
  }
});

canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  if (!state.started || state.won) return;
  const point = stagePoint(event);
  const spot = hotspotAt(state, point.x, point.y);
  if (!spot) return;
  const wasLook = state.lookMode;
  state.lookMode = true;
  walkTo(spot.walkX, spot);
  state.lookMode = wasLook;
});

const keysDown = new Set();
window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  keysDown.add(key);
  if (!state.started) {
    if (key === "enter" || key === " ") beginNight();
    return;
  }
  if (key === "q") {
    state.lookMode = !state.lookMode;
    refreshChrome();
  } else if (key === "m") {
    sound.toggle();
    refreshChrome();
  } else if (key === "1" && state.hasKey) {
    toggleHeldItem(state, "key");
    refreshChrome();
  } else if (key === "2" && state.hasOil) {
    toggleHeldItem(state, "oil");
    refreshChrome();
  } else if (key === "e") {
    const near = nearestHotspot();
    if (near) walkTo(near.walkX, near);
  }
});
window.addEventListener("keyup", (event) => keysDown.delete(event.key.toLowerCase()));

function nearestHotspot() {
  let best = null;
  let bestDist = Infinity;
  for (const spot of [hotspotAt(state, state.maraX, 420), hotspotAt(state, state.maraX - 60, 420), hotspotAt(state, state.maraX + 60, 420)]) {
    if (spot && Math.abs(spot.walkX - state.maraX) < bestDist) {
      best = spot;
      bestDist = Math.abs(spot.walkX - state.maraX);
    }
  }
  return best;
}

function beginNight() {
  state.started = true;
  state.startedAt = performance.now();
  titleCard.hidden = true;
  say("Mara", "Right. Oil, flame, key — in that order. Bram, if you're awake, I'm starting.");
  refreshChrome();
}

function restartNight() {
  state = freshState();
  endCard.hidden = true;
  titleCard.hidden = false;
  speakerEl.textContent = state.speaker;
  lineEl.textContent = state.line;
  refreshChrome();
}

document.getElementById("btn-start").addEventListener("click", beginNight);
document.getElementById("btn-again").addEventListener("click", restartNight);
document.getElementById("btn-restart").addEventListener("click", restartNight);
lookBtn.addEventListener("click", () => {
  state.lookMode = !state.lookMode;
  refreshChrome();
});
soundBtn.addEventListener("click", () => {
  sound.toggle();
  refreshChrome();
});

// Screenshot states: ?shot=cover|start|lamp|end stages a truthful moment of
// play so the maker's screenshots show the real game at its best.
function stageShot(name) {
  state.started = true;
  state.startedAt = performance.now() - 45000;
  titleCard.hidden = name !== "start";
  endCard.hidden = name !== "end";
  if (name === "start") {
    state.started = false;
    titleCard.hidden = false;
    say("Mara", "The storm took the light an hour ago. The fleet comes home through the rocks at midnight.");
  } else if (name === "cover") {
    state.hasKey = true;
    state.hasOil = true;
    state.lampOiled = true;
    state.lampLit = true;
    state.readLog = true;
    state.bramTalks = 2;
    state.maraX = 820;
    state.targetX = 820;
    state.facing = 1;
    state.selectedItem = "key";
    hovered = hotspotAt(state, 1150, 360);
    // Park the hover label over the door so a still frame shows the verb.
    hoverLabel.hidden = false;
    hoverLabel.textContent = "Unlock the door with the Brass Key";
    hoverLabel.style.left = "88%";
    hoverLabel.style.top = "44%";
    say("Bram", "There she burns. Now the key, girl — the lock's warm, it'll turn sweet as butter. Signal them home.");
  } else if (name === "lamp") {
    state.hasKey = true;
    state.hasOil = true;
    state.lampOiled = true;
    state.lampLit = true;
    state.readLog = true;
    state.maraX = 640;
    state.targetX = 640;
    state.facing = -1;
    say("Mara", "One match from the mantel tin… catch… there. Oh, there you are, old girl. Light!");
  } else if (name === "end") {
    state.hasKey = true;
    state.hasOil = true;
    state.lampOiled = true;
    state.lampLit = true;
    state.doorOpen = true;
    state.won = true;
    state.clicks = 9;
    state.maraX = 1040;
    state.targetX = 1040;
    state.facing = 1;
    say("Mara", "It turns! Bram — Bram, look! They're turning! The fleet is turning for home!");
    endStats.textContent = "The watch took 96 seconds and 9 decisions. Bram is already telling it taller.";
    endCard.hidden = false;
  }
  refreshChrome();
  // Finish the typewriter at once for a still frame.
  clearInterval(typeTimer);
  lineEl.textContent = state.line;
  speakerEl.textContent = state.speaker;
}

function frame(now) {
  // Keyboard walking.
  if (state.started && !state.won) {
    let dir = 0;
    if (keysDown.has("a") || keysDown.has("arrowleft")) dir -= 1;
    if (keysDown.has("d") || keysDown.has("arrowright")) dir += 1;
    if (dir !== 0) {
      state.pendingHotspot = null;
      state.maraX = Math.max(120, Math.min(1150, state.maraX + dir * 3.4));
      state.targetX = state.maraX;
      state.facing = dir;
      state.walking = true;
    }
  }

  // Walk toward the click target, then act on arrival.
  if (state.walking) {
    const dx = state.targetX - state.maraX;
    if (Math.abs(dx) <= 4) {
      state.maraX = state.targetX;
      state.walking = false;
      if (state.pendingHotspot) arriveAt(state.pendingHotspot);
    } else {
      state.maraX += Math.sign(dx) * Math.min(4.2, Math.abs(dx));
      state.facing = dx > 0 ? 1 : -1;
      if (now - stepAt > 260) {
        stepAt = now;
        sound.play("step");
      }
    }
  }

  drawScene(ctx, state, hovered, now, Boolean(shotMode));
  requestAnimationFrame(frame);
}

// Boot.
titleCard.hidden = false;
speakerEl.textContent = state.speaker;
lineEl.textContent = state.line;
refreshChrome();
if (shotMode) stageShot(shotMode);
requestAnimationFrame(frame);

// A small handle for the maker's own play-tests in a headless browser.
window.__lampGame = {
  get state() { return state; },
  clickHotspot(id) {
    const spot = hotspotAt(state, 0, 0) || null;
    void spot;
    const all = { bram: [170, 470], logbook: [325, 485], lamp: [641, 300], oil: [856, 350], key: [1018, 380], door: [1150, 360] };
    const [x, y] = all[id] || [0, 0];
    const found = hotspotAt(state, x, y);
    if (found) walkTo(found.walkX, found);
    return Boolean(found);
  },
  begin: beginNight,
};
