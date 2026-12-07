// inventory.js — the strip under the scene. One job: show what Mara carries
// and let the player choose an item to hold.

import { ITEMS } from "./story.js";

export function renderInventory(state, slotsEl, onPick) {
  slotsEl.replaceChildren();
  const carried = [];
  if (state.hasKey) carried.push(ITEMS.key);
  if (state.hasOil) carried.push(ITEMS.oil);

  if (carried.length === 0) {
    const empty = document.createElement("div");
    empty.className = "slot empty";
    empty.innerHTML = `<span class="icon">·</span><span class="name">empty pockets</span>`;
    slotsEl.appendChild(empty);
    return;
  }

  for (const item of carried) {
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "slot" + (state.selectedItem === item.id ? " selected" : "");
    slot.dataset.item = item.id;
    slot.setAttribute("aria-pressed", state.selectedItem === item.id ? "true" : "false");
    slot.innerHTML = `<span class="icon">${item.icon}</span><span class="name">${item.name}</span>`;
    slot.addEventListener("click", () => onPick(item.id));
    slotsEl.appendChild(slot);
  }
}

export function toggleHeldItem(state, itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  return state.selectedItem;
}
