const app = document.querySelector("#app");
const startedAt = performance.now();
const repTimes = [2, 5, 8, 11, 14, 17];
const setDuration = 18;
const restDuration = 12;
const setCount = 3;
const cycle = setDuration + restDuration;
let previousFrame;

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function update(now = performance.now()) {
  const elapsed = Math.floor((now - startedAt) / 1000);
  const offset = elapsed % cycle;
  const complete = elapsed >= (setCount - 1) * cycle + setDuration;
  const resting = !complete && offset >= setDuration;
  const frame = complete ? "complete" : elapsed;
  if (previousFrame === frame) return;
  previousFrame = frame;

  const metric = complete ? "3 sets" : resting
    ? clock(cycle - offset)
    : `${repTimes.filter((time) => time <= offset).length} / ${repTimes.length}`;
  const detail = complete ? "Workout complete" : resting
    ? "Rest"
    : `Reps · 25 lb · ${clock(offset)}`;

  app.innerHTML = `<p class="glance-value">${metric}</p><p class="glance-label">${detail}</p>`;
  if (complete) clearInterval(ticker);
}

const ticker = setInterval(update, 200);
update();
document.addEventListener("visibilitychange", () => update());

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch((error) => console.warn("Offline setup failed", error));
}
