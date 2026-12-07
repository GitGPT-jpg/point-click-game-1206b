// story.js — the tale itself: hotspots, items, dialogue and puzzle logic.
// One job: decide what happens when Mara touches the room. Drawing lives in
// scene.js, sound in audio.js, page wiring in main.js.

export const STAGE_W = 1280;
export const STAGE_H = 720;
export const FLOOR_Y = 612; // where feet meet the boards

// Five hotspots. Rects are in stage coordinates; walkX is where Mara stands.
export const HOTSPOTS = [
  { id: "bram",    label: "Talk to Bram",      lookLabel: "Look at Bram",      x: 96,   y: 372, w: 150, h: 210, walkX: 300 },
  { id: "logbook", label: "Read the logbook",  lookLabel: "Look at the logbook", x: 262, y: 452, w: 128, h: 66, walkX: 330 },
  { id: "window",  label: "Watch the fleet",   lookLabel: "Look out the window", x: 332, y: 84,  w: 196, h: 216, walkX: 430 },
  { id: "lamp",    label: "Use the great lamp", lookLabel: "Look at the lamp", x: 566,  y: 150, w: 150, h: 300, walkX: 640 },
  { id: "oil",     label: "Take the Oil Can",  lookLabel: "Look at the shelf",  x: 800,  y: 300, w: 120, h: 96,  walkX: 858 },
  { id: "key",     label: "Take the Brass Key", lookLabel: "Look at the hook",  x: 982,  y: 330, w: 84,  h: 110, walkX: 1022 },
  { id: "door",    label: "Use the door",      lookLabel: "Look at the door",   x: 1086, y: 190, w: 142, h: 360, walkX: 1062 },
];

export const ITEMS = {
  key: { id: "key", name: "Brass Key", icon: "🗝️" },
  oil: { id: "oil", name: "Oil Can", icon: "🛢️" },
};

export function freshState() {
  return {
    started: false,
    won: false,
    maraX: 470,
    targetX: 470,
    facing: 1,
    walking: false,
    pendingHotspot: null,
    lookMode: false,
    selectedItem: null,
    hasKey: false,
    hasOil: false,
    lampOiled: false,
    lampLit: false,
    doorOpen: false,
    readLog: false,
    bramTalks: 0,
    clicks: 0,
    startedAt: 0,
    speaker: "Mara",
    line: "The storm took the light an hour ago. The fleet comes home through the rocks at midnight.",
  };
}

export function hotspotAt(state, x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      if (spot.id === "key" && state.hasKey) continue;
      if (spot.id === "oil" && state.hasOil) continue;
      return spot;
    }
  }
  return null;
}

export function hoverText(state, spot) {
  if (!spot) return "";
  if (state.lookMode) return spot.lookLabel;
  if (state.selectedItem === "oil" && spot.id === "lamp") return "Pour Oil Can into the lamp";
  if (state.selectedItem === "key" && spot.id === "door") return "Unlock the door with the Brass Key";
  if (state.selectedItem === "key") return `Use Brass Key on ${spot.label.replace(/^(Take|Use|Read|Talk to) /, "")}`;
  if (state.selectedItem === "oil") return `Use Oil Can on ${spot.label.replace(/^(Take|Use|Read|Talk to) /, "")}`;
  if (spot.id === "lamp" && state.lampLit) return "Look at the burning lamp";
  if (spot.id === "lamp" && state.lampOiled) return "Light the lamp";
  if (spot.id === "lamp" && state.hasOil) return "Fill the lamp with oil";
  if (spot.id === "door" && state.lampLit && state.hasKey) return "Unlock the door";
  return spot.label;
}

export function objectiveText(state) {
  if (state.won) return "Objective complete: the fleet is turning for home.";
  if (state.lampLit && state.hasKey) return "Objective: unlock the door and signal the fleet.";
  if (state.lampLit) return "Objective: find the Brass Key — the door lock is warm now.";
  if (state.lampOiled) return "Objective: light the lamp. The mantel tin holds matches.";
  if (state.hasOil && state.hasKey) return "Objective: fill the lamp with oil, then light it.";
  if (state.hasOil) return "Objective: fill the lamp — and mind the Brass Key by the door.";
  if (state.hasKey) return "Objective: find lamp oil. Bram's shelf, perhaps.";
  return "Objective: light the lamp before the fleet reaches the rocks.";
}

// Examine lines: what Mara notices without touching anything.
const LOOK_LINES = {
  bram: ["Mara", "Bram kept this light for forty years. His knees retired before he did. He hears everything in this room."],
  logbook: ["Mara", "Father's logbook, open at tonight's page. His hand is steady even in a storm."],
  window: ["Mara", "Rain on the glass, and beyond it the rocks. Three lanterns out there, holding off, waiting for our light."],
  lamp: ["Mara", "The great lamp. Cold glass, a dry wick, and a smell of old paraffin. It wants oil before it wants flame."],
  oil: ["Mara", "Bram's shelf: lamp oil, a tin of matches, and a chipped mug that says HARBOUR MASTER."],
  key: ["Mara", "The Brass Key hangs by the door, where it has hung every night of my life."],
  door: ["Mara", "The door to the gallery. The lock is green with rust and the dark out there is total."],
};

// Bram remembers: his lines follow what Mara has actually done.
function bramLine(state) {
  state.bramTalks += 1;
  if (state.lampLit && state.hasKey) {
    return ["Bram", "There she burns. Now the key, girl — the lock's warm, it'll turn sweet as butter. Signal them home."];
  }
  if (state.lampLit) {
    return ["Bram", "You lit her without me? Forty years I waited to say that. The key's on its hook — go on, signal them."];
  }
  if (state.lampOiled) {
    return ["Bram", "Oil in, good. Matches are in the mantel tin by the lamp. Strike one like you mean it."];
  }
  if (state.hasOil && state.hasKey) {
    return ["Bram", "Key and oil both — your father's hands, those. Fill her slow, light her steady, then the door."];
  }
  if (state.hasOil) {
    return ["Bram", "That's my oil can you've got. Fill the lamp, and take the brass key off its hook while you're at it."];
  }
  if (state.hasKey) {
    return ["Bram", "You took your father's key. Good. Now oil — my shelf, green can. A dry lamp lit is a lamp ruined."];
  }
  if (state.readLog) {
    return ["Bram", "Read his page, did you? He wrote it for a night like this. Oil first, flame second, key last. In that order."];
  }
  if (state.bramTalks === 1) {
    return ["Bram", "Mara. The light's out and my knees won't climb. You're keeper tonight: oil on my shelf, key on its hook, and your father's logbook knows the rest."];
  }
  return ["Bram", "Still dark out there, keeper. Oil, flame, key. The logbook says it plainer than I can."];
}

function useLamp(state, fx) {
  if (state.lampLit) {
    return ["Mara", "She burns steady and gold. Somewhere out there, three crews are breathing again."];
  }
  if (!state.lampOiled) {
    if (state.hasOil) {
      state.lampOiled = true;
      state.selectedItem = null;
      fx.play("pour");
      return ["Mara", "Slow and steady… the reservoir drinks. The wick darkens. Now she only wants a flame."];
    }
    return ["Mara", "Bone dry. Lighting a dry wick ruins it — Bram would haunt me. Oil first. His shelf, green can."];
  }
  state.lampLit = true;
  state.selectedItem = null;
  fx.play("light");
  return ["Mara", "One match from the mantel tin… catch… there. Oh, there you are, old girl. Light!" ];
}

function useDoor(state, fx) {
  if (state.doorOpen) {
    return ["Mara", "The gallery door stands open to the rain and the turning lights."];
  }
  if (!state.lampLit) {
    return ["Mara", "The keyhole is pitch black and the lock is stiff with rust. I need the lamp's light — and its warmth — first."];
  }
  if (!state.hasKey) {
    return ["Mara", "Warm now, and I can see the keyhole plainly. The Brass Key hangs on its hook, two steps away."];
  }
  state.doorOpen = true;
  state.won = true;
  state.selectedItem = null;
  fx.play("door");
  return ["Mara", "It turns! Bram — Bram, look! They're turning! The fleet is turning for home!"];
}

function useItemOn(state, item, spot, fx) {
  if (item === "oil" && spot.id === "lamp") return useLamp(state, fx);
  if (item === "key" && spot.id === "door") return useDoor(state, fx);
  if (item === "key" && spot.id === "lamp") {
    return ["Mara", "I am not unlocking the lamp, Mara. Oil goes in the lamp. The key goes in the door."];
  }
  if (item === "oil" && spot.id === "door") {
    return ["Mara", "Oil on the hinges? The lock wants warmth and the key, in that order. The lamp first."];
  }
  if (item === "oil" && spot.id === "bram") {
    return ["Bram", "Keep your oil, girl. I'm seasoned enough. The lamp's thirstier than I am."];
  }
  if (item === "key" && spot.id === "bram") {
    return ["Bram", "Your father's key. He'd be proud you're the one turning it tonight. Door's that way, once she's lit."];
  }
  if (item === "oil" && spot.id === "logbook") {
    return ["Mara", "Oil on father's logbook? Absolutely not. He'd rise from the deep to scold me."];
  }
  if (item === "key" && spot.id === "logbook") {
    return ["Mara", "The logbook has no lock. It has answers, though — if I read it instead of poking it."];
  }
  return ["Mara", "That does nothing here. Think, keeper: oil, flame, key."];
}

// Main interaction. fx provides play(name) for sound cues.
// Returns [speaker, line].
export function interact(state, spot, fx) {
  if (state.lookMode) {
    const look = LOOK_LINES[spot.id];
    if (spot.id === "lamp" && state.lampLit) return ["Mara", "Gold light, steady as a heartbeat. The glass hums faintly with the heat."];
    if (spot.id === "door" && state.lampLit) return ["Mara", "Lamplight spills across the lock. The rust has loosened in the warmth — the key should turn now."];
    return look;
  }
  if (state.selectedItem) {
    return useItemOn(state, state.selectedItem, spot, fx);
  }
  switch (spot.id) {
    case "bram":
      fx.play("talk");
      return bramLine(state);
    case "logbook": {
      const first = !state.readLog;
      state.readLog = true;
      fx.play("page");
      return ["Logbook", first
        ? "“Storm night drill: oil the reservoir BEFORE any flame. A lit lamp warms the gallery lock — rust gives way to heat. Key turns last.” — E. Vane, keeper"
        : "“Oil before flame. Heat before key.” Father underlined it twice. He knew I'd need it tonight."];
    }
    case "window":
      fx.play("page");
      if (state.lampLit) {
        return ["Mara", "There — the lanterns are swinging round. They've seen us. They know the way home now."];
      }
      if (state.lampOiled) {
        return ["Mara", "Three lanterns, holding off the rocks. The lamp is oiled and ready. One match, Mara. Just one match."];
      }
      return ["Mara", "Three lanterns out there, riding the swell and waiting. Every minute dark is a minute nearer the rocks. Oil, flame, key."];
    case "key":
      state.hasKey = true;
      fx.play("pickup");
      return ["Mara", "The Brass Key. Heavier than it looks — or is that the night? Into my pocket you go."];
    case "oil":
      state.hasOil = true;
      fx.play("pickup");
      return ["Mara", "Bram's Oil Can, green and dented, half full. Enough. It has to be enough."];
    case "lamp":
      return useLamp(state, fx);
    case "door":
      return useDoor(state, fx);
    default:
      return ["Mara", "Nothing to do there."];
  }
}
