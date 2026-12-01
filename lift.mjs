import {
  STORAGE_KEY, routine, programs, programFor, programSets, newState, startSession, upcomingSet, setPlan,
  logSet, extendRest, skipRest, undoSet, finishSession, remainingSeconds,
} from "./session.mjs";
import { drawMovement } from "./movements.mjs";
import { movementLibrary } from "./library.mjs";

const app = document.querySelector("#app");
const warning = document.querySelector("#storage-warning");
let state = newState();
let page = "session";
const pageSize = 4;
let split = "Push";
let libraryPage = 0;
let cardIndex = 0;
const splitEntries = () => movementLibrary.filter((entry) => entry.split === split);
let draft;
let setStartedAt;
let livePlan;

function storageWarning() {
  warning.hidden = false;
  warning.textContent = "Local storage is unavailable. This workout may be lost when Core closes.";
}

try {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) state = JSON.parse(stored);
} catch {
  storageWarning();
}

function commit(nextState) {
  state = nextState;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    storageWarning();
  }
  page = "session";
  setStartedAt = undefined;
  render();
}

function button(action, label, primary = false, disabled = false) {
  return `<button type="button" data-action="${action}" class="${primary ? "primary" : ""}" ${disabled ? "disabled" : ""}>${label}</button>`;
}

function actions(...buttons) {
  return `<div class="actions">${buttons.join("")}</div>`;
}

function frame(status, content) {
  return `<header><span class="brand">CORE</span><span>${status}</span></header>${content}`;
}

function clock(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function workoutView() {
  const session = state.active;
  const slot = upcomingSet(session);
  const totalSets = programSets(programFor(session));
  if (page === "finish") {
    return frame("Workout", `<h1>End workout?</h1><p class="context">${session.sets.length} of ${totalSets} sets logged</p>
      ${actions(button("back", "Keep lifting", true), button("finish", session.sets.length ? "Save and end" : "End workout"))}`);
  }
  if (!slot) {
    return frame("Workout complete", `<h1>${totalSets} sets logged</h1>
      ${actions(button("finish", "Save workout", true), button("undo", "Undo last set"))}`);
  }
  if (session.restUntil !== null) {
    return frame("Between sets", `<h1 id="rest-title">Rest remaining</h1><p class="metric timer" id="rest-clock"></p>
      <p class="context">Next · ${slot.exercise.name} · Set ${slot.number} of ${slot.exercise.sets}</p>
      ${actions(button("next", remainingSeconds(session.restUntil, Date.now()) ? "Skip rest" : "Next set", true), button("extend", "+30 sec"))}
      ${actions(button("undo", "Undo set"), button("ask-finish", "End workout"))}`);
  }
  if (page === "lifting") {
    return frame(`Set ${slot.number} of ${slot.exercise.sets}`, `<h1>${slot.exercise.name}</h1>
      <p class="metric" id="set-clock">0:00</p><p class="context">Elapsed · ${draft.weight} lb · ${draft.reps} target reps</p>
      ${actions(button("log-adjusted", "Log set", true), button("review", "Edit results"), button("back", "Cancel"))}`);
  }
  if (page === "adjust") {
    return frame(`Set ${slot.number} of ${slot.exercise.sets}`, `<h1>Adjust set</h1><div class="rows">
      <div class="row">${button("weight-down", "−5 lb", false, draft.weight <= 0)}<output>${draft.weight} lb</output>${button("weight-up", "+5 lb", false, draft.weight >= 1500)}</div>
      <div class="row">${button("reps-down", "−1 rep", false, draft.reps <= 1)}<output>${draft.reps} reps</output>${button("reps-up", "+1 rep", false, draft.reps >= 100)}</div>
      </div>${actions(button("weight-fast-down", "−25 lb", false, draft.weight <= 0), button("weight-fast-up", "+25 lb", false, draft.weight >= 1500))}
      ${actions(button(setStartedAt ? "log-adjusted" : "start-set", setStartedAt ? "Log set" : "Start set", true), button(setStartedAt ? "resume-set" : "back", "Cancel"))}`);
  }
  const { weight, reps, last } = setPlan(state, slot);
  return frame(`Set ${slot.number} of ${slot.exercise.sets}`, `<h1>${slot.exercise.name}</h1>
    <canvas class="movement" width="438" height="160" data-movement="${slot.exerciseIndex}" role="img" aria-label="${slot.exercise.name}: two reference positions"></canvas>
    <p class="metric">${slot.exercise.bodyweight && !weight ? `${reps} reps` : `${weight} lb × ${reps}`}</p>
    <p class="context">${last ? `Last workout · ${last.weight} lb × ${last.reps}` : slot.exercise.bodyweight ? "Bodyweight" : "Adjust to enter your working weight."}</p>
    ${actions(button("start-set", "Start set", true, !weight && !last && !slot.exercise.bodyweight), button("adjust", "Adjust"), button("ask-finish", "End"))}
    ${session.sets.length ? actions(button("undo", "Undo last set")) : ""}`);
}

function libraryView() {
  if (page === "library") {
    return frame("Library", `<h1>Movements</h1><p class="context">${movementLibrary.length} illustrated exercises</p>
      ${actions(button("library-push", "Push", true), button("library-pull", "Pull"), button("library-legs", "Legs"))}
      ${actions(button("back", "Back"))}`);
  }
  const entries = splitEntries();
  if (page === "library-card") {
    const entry = entries[cardIndex];
    return frame(`${split} · ${cardIndex + 1} of ${entries.length}`, `<h1>${entry.name}</h1>
      <canvas class="movement" width="438" height="160" data-library-movement="${movementLibrary.indexOf(entry)}" role="img" aria-label="${entry.name}: two reference positions"></canvas>
      <p class="context">${entry.equipment}</p><p class="movement-cue">${entry.cue}</p>
      ${actions(button("card-prev", "Previous", false, cardIndex === 0),
        button("card-next", "Next", true, cardIndex === entries.length - 1), button("library-list", "View list"))}`);
  }
  const first = libraryPage * pageSize;
  const pageCount = Math.ceil(entries.length / pageSize);
  const rows = entries.slice(first, first + pageSize).map((entry, index) =>
    button(`movement-${first + index}`, entry.name, index === 0));
  return frame(`Library · ${libraryPage + 1} of ${pageCount}`, `<h1>${split}</h1>
    <div class="library-list">${rows.join("")}</div>
    ${actions(button("library-prev", "Previous page", false, libraryPage === 0),
      button("library-next", "Next page", false, libraryPage === pageCount - 1), button("library", "Splits"))}`);
}

function returnToLibraryList() {
  libraryPage = Math.floor(cardIndex / pageSize);
  page = "library-list";
  render(`movement-${cardIndex}`);
}

function homeView() {
  if (page.startsWith("library")) return libraryView();
  const last = state.history.at(-1);
  if (page === "history" && last) {
    const rows = last.sets.map(({ exerciseIndex, number, weight, reps }) =>
      `<li>${routine[exerciseIndex].name} · Set ${number} · ${weight} lb × ${reps}</li>`);
    return frame("History", `<h1>Last workout</h1><p class="context">${last.sets.length} sets · ${clock(Math.max(0, Math.floor((last.endedAt - last.startedAt) / 1000)))}</p>
      <ol class="context">${rows.join("")}</ol>${actions(button("back", "Back", true))}`);
  }
  if (page === "programs") {
    return frame("Lift", `<h1>Choose a split</h1>
      ${actions(button("start-push", "Push", true), button("start-pull", "Pull"), button("start-legs", "Legs"))}
      ${actions(button("back", "Back"))}`);
  }
  const totalSets = programSets(programs.full);
  return frame("Lift", `<h1>Full body</h1><p class="context">3 lifts · ${totalSets} sets</p>
    <p class="context">${programs.full.lifts.map((index) => routine[index].name).join(" · ")}</p>
    ${actions(button("start", "Start workout", true), button("programs", "Push / Pull / Legs"), button("library", "Movements"), last ? button("history", "Last workout") : "")}`);
}

function updateTimer() {
  const setClock = document.querySelector("#set-clock");
  if (setClock && setStartedAt !== undefined) {
    const elapsed = clock(Math.max(0, Math.floor((Date.now() - setStartedAt) / 1000)));
    if (setClock.textContent !== elapsed) setClock.textContent = elapsed;
  }
  const display = document.querySelector("#rest-clock");
  if (!display) return;
  const seconds = remainingSeconds(state.active.restUntil, Date.now());
  const title = seconds ? "Rest remaining" : "Rest complete";
  if (display.textContent !== clock(seconds)) display.textContent = clock(seconds);
  const heading = document.querySelector("#rest-title");
  if (heading.textContent !== title) heading.textContent = title;
  const next = app.querySelector('[data-action="next"]');
  const label = seconds ? "Skip rest" : "Next set";
  if (next.textContent !== label) next.textContent = label;
}

function render(preferredAction) {
  app.innerHTML = state.active ? workoutView() : homeView();
  const movement = app.querySelector("canvas");
  if (movement) drawMovement(movement);
  updateTimer();
  const buttons = [...app.querySelectorAll("button:not(:disabled)")];
  const target = buttons.find((item) => item.dataset.action === preferredAction) ??
    buttons.find((item) => item.classList.contains("primary")) ?? buttons[0];
  target?.focus({ preventScroll: true });
}

const adjustments = {
  "weight-fast-down": { key: "weight", delta: -25, min: 0, max: 1500 },
  "weight-fast-up": { key: "weight", delta: 25, min: 0, max: 1500 },
  "weight-down": { key: "weight", delta: -5, min: 0, max: 1500 },
  "weight-up": { key: "weight", delta: 5, min: 0, max: 1500 },
  "reps-down": { key: "reps", delta: -1, min: 1, max: 100 },
  "reps-up": { key: "reps", delta: 1, min: 1, max: 100 },
};

app.addEventListener("click", (event) => {
  const action = event.target.closest("button")?.dataset.action;
  const now = Date.now();
  switch (action) {
    case "start": return commit(startSession(state, now));
    case "start-push": return commit(startSession(state, now, "push"));
    case "start-pull": return commit(startSession(state, now, "pull"));
    case "start-legs": return commit(startSession(state, now, "legs"));
    case "programs": page = "programs"; break;
    case "library": page = "library"; break;
    case "library-push":
    case "library-pull":
    case "library-legs":
      split = { "library-push": "Push", "library-pull": "Pull", "library-legs": "Legs" }[action];
      libraryPage = 0;
      page = "library-list";
      break;
    case "library-prev": libraryPage--; break;
    case "library-next": libraryPage++; break;
    case "library-list": return returnToLibraryList();
    case "card-prev": cardIndex--; return render(action);
    case "card-next": cardIndex++; return render(action);
    case "start-set":
      if (page !== "adjust") draft = setPlan(state, upcomingSet(state.active));
      livePlan = { ...draft };
      setStartedAt = now;
      page = "lifting";
      break;
    case "resume-set":
      draft = { ...livePlan };
      page = "lifting";
      break;
    case "review":
      page = "adjust";
      break;
    case "log-adjusted": return commit(logSet(state, draft, now));
    case "extend": return commit(extendRest(state, now));
    case "next": return commit(skipRest(state));
    case "undo": return commit(undoSet(state));
    case "finish": return commit(finishSession(state, now));
    case "adjust":
      draft = setPlan(state, upcomingSet(state.active));
      page = "adjust";
      break;
    case "history": page = "history"; break;
    case "ask-finish": page = "finish"; break;
    case "back": setStartedAt = undefined; page = "session"; break;
    default: {
      if (action?.startsWith("movement-")) {
        cardIndex = Number(action.slice("movement-".length));
        page = "library-card";
        break;
      }
      if (!Object.hasOwn(adjustments, action)) return;
      const { key, delta, min, max } = adjustments[action];
      draft[key] = Math.max(min, Math.min(max, draft[key] + delta));
      render(action);
      return;
    }
  }
  render();
});

document.addEventListener("keydown", (event) => {
  const directions = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  if (event.key === "Escape" && page !== "session") {
    event.preventDefault();
    if (page === "library-card") return returnToLibraryList();
    page = page === "library-list" ? "library" : "session";
    setStartedAt = undefined;
    render();
  }
  if (event.key === "Enter" && event.repeat) event.preventDefault();
  if (!Object.hasOwn(directions, event.key)) return;
  const buttons = [...app.querySelectorAll("button:not(:disabled)")];
  if (!buttons.length) return;
  event.preventDefault();
  const current = buttons.indexOf(document.activeElement);
  const next = current < 0 ? 0 : (current + directions[event.key] + buttons.length) % buttons.length;
  buttons[next].focus();
});

render();
setInterval(updateTimer, 250);
document.addEventListener("visibilitychange", updateTimer);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch((error) => console.warn("Offline setup failed", error));
}
