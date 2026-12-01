import { movementLibrary } from "./library.mjs";

const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const byName = new Map(movementLibrary.map((entry) => [normalize(entry.name), entry]));
const aliases = {
  rdl: "Romanian deadlift", "rdls": "Romanian deadlift", "romanian dead lift": "Romanian deadlift",
  deadlift: "Conventional deadlift", "dead lift": "Conventional deadlift",
  squat: "Barbell back squat", "back squat": "Barbell back squat", "front squat": "Barbell front squat",
  bench: "Bench press", "flat bench press": "Bench press", "barbell bench press": "Bench press",
  ohp: "Overhead press", "shoulder press": "Overhead press", "push ups": "Push-up",
  pushup: "Push-up", pushups: "Push-up", pullup: "Pull-up", pullups: "Pull-up", "pull ups": "Pull-up",
  chinups: "Chin-up", "chin ups": "Chin-up", "lat pull down": "Lat pulldown",
  "hip thrust": "Barbell hip thrust", "bulgarian split squats": "Bulgarian split squat",
  "bicep curl": "Dumbbell curl", "calf raise": "Standing calf raise",
};

export function findMovement(value) {
  if (typeof value !== "string" || value.length > 160) return undefined;
  const key = normalize(value)
    .replace(/^(?:hey meta )?(?:core lift )?(?:please )?(?:show(?: me)?|display|open|pull up) /, "")
    .replace(/^(?:the|a|an) /, "")
    .replace(/(?: in core lift| please| technique| form)+$/, "");
  return byName.get(key) ?? (Object.hasOwn(aliases, key) ? byName.get(normalize(aliases[key])) : undefined);
}
