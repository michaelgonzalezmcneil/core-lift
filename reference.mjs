import { movementLibrary } from "./library.mjs";
import { drawMovement } from "./movements.mjs";
import { drawAnatomy, muscleLabels } from "./anatomy.mjs";
import { muscleGroups } from "./muscle-map.mjs";
import { findMovement } from "./lookup.mjs";

const app = document.querySelector("#app");
app.classList.add("reference");

function showMovement(entry) {
  const groups = muscleGroups[entry.name];
  const labels = groups.map((group) => muscleLabels[group]).join(" · ");
  app.innerHTML = `<header><span class="brand">CORE</span><span>${entry.split}</span></header>
    <h1>${entry.name}</h1>
    <canvas class="movement reference-poses" width="438" height="160" data-library-movement="${movementLibrary.indexOf(entry)}"
      role="img" aria-label="Movement positions"></canvas>
    <p class="movement-cue">${entry.cue}</p>
    <section class="muscle-panel" aria-label="Muscle groups">
      <p class="muscle-label">${labels}</p>
      <canvas class="anatomy" width="380" height="188" role="img" aria-label="Front and back anatomy highlighting ${labels}"></canvas>
      <div class="anatomy-views" aria-hidden="true"><span>Front</span><span>Back</span></div>
    </section>`;
  drawMovement(app.querySelector(".reference-poses"));
  drawAnatomy(app.querySelector(".anatomy"), groups);
}

function showPrompt() {
  app.innerHTML = `<header><span class="brand">CORE</span></header>
    <h1>Movement reference</h1><p class="context">Try “Hey Meta, show Romanian deadlift.”</p>`;
}

const tool = {
  name: "core_lift_show_movement",
  description: "Display a requested lifting exercise in Core Lift with reference poses and an anatomy diagram. Use when the wearer says a movement name or asks to see its form.",
  inputSchema: {
    type: "object",
    properties: { movement: { type: "string", description: "Exercise name as requested by the wearer, such as bench press or Romanian deadlift." } },
    required: ["movement"],
    additionalProperties: false,
  },
  execute(args) {
    const entry = findMovement(args?.movement);
    if (!entry) {
      return { isError: true, content: [{ type: "text", text: "No matching exercise. Ask for the full exercise name, including equipment if applicable." }] };
    }
    showMovement(entry);
    return { content: [{ type: "text", text: `Showing ${entry.name}.` }] };
  },
};

const initial = findMovement(new URLSearchParams(location.search).get("movement"));
if (initial) showMovement(initial);
else showPrompt();

try {
  const context = document.modelContext;
  if (typeof context?.registerTool === "function") {
    Promise.resolve(context.registerTool(tool)).catch((error) => console.warn("Voice tool registration failed", error));
  }
} catch (error) {
  console.warn("Voice tool registration failed", error);
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch((error) => console.warn("Offline setup failed", error));
}
