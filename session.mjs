export const STORAGE_KEY = "core-lift-v1";

export const routine = [
  { name: "Bench press", sets: 3, weight: 0, reps: 6, rest: 90 },
  { name: "Dumbbell row", sets: 3, weight: 0, reps: 8, rest: 75 },
  { name: "Goblet squat", sets: 3, weight: 0, reps: 10, rest: 90 },
  { name: "Overhead press", sets: 3, weight: 0, reps: 8, rest: 90 },
  { name: "Push-up", sets: 3, weight: 0, reps: 10, rest: 60, bodyweight: true },
  { name: "Lat pulldown", sets: 3, weight: 0, reps: 10, rest: 75 },
  { name: "Dumbbell curl", sets: 3, weight: 0, reps: 10, rest: 60 },
  { name: "Romanian deadlift", sets: 3, weight: 0, reps: 8, rest: 90 },
  { name: "Reverse lunge", sets: 3, weight: 0, reps: 8, rest: 75 },
];

export const programs = {
  full: { name: "Full body", lifts: [0, 1, 2] },
  push: { name: "Push", lifts: [0, 3, 4] },
  pull: { name: "Pull", lifts: [1, 5, 6] },
  legs: { name: "Legs", lifts: [2, 7, 8] },
};

export function programFor(session) {
  return programs[session?.program] ?? programs.full;
}

export function programSets(program) {
  return program.lifts.reduce((total, index) => total + routine[index].sets, 0);
}

export const totalSets = programSets(programs.full);

export function newState() {
  return { active: null, history: [] };
}

export function startSession(state, now, program = "full") {
  if (state.active) return state;
  return { ...state, active: { program, startedAt: now, sets: [], restUntil: null } };
}

export function upcomingSet(session) {
  let index = session.sets.length;
  for (const exerciseIndex of programFor(session).lifts) {
    const exercise = routine[exerciseIndex];
    if (index < exercise.sets) return { exercise, exerciseIndex, number: index + 1 };
    index -= exercise.sets;
  }
  return null;
}

export function setPlan(state, slot) {
  const matches = (set) => set.exerciseIndex === slot.exerciseIndex;
  const last = state.history.flatMap((session) => session.sets).filter(matches).at(-1);
  const current = state.active.sets.filter(matches).at(-1);
  const target = current ?? last ?? slot.exercise;
  return { weight: target.weight, reps: target.reps, last };
}

export function logSet(state, values, now) {
  const session = state.active;
  if (!session || session.restUntil !== null) return state;
  const slot = upcomingSet(session);
  if (!slot || !Number.isFinite(values.weight) || values.weight < 0 || values.weight > 1500 ||
      !Number.isInteger(values.reps) || values.reps < 1 || values.reps > 100) return state;
  const sets = [...session.sets, {
    exerciseIndex: slot.exerciseIndex, number: slot.number, weight: values.weight, reps: values.reps,
  }];
  const restUntil = sets.length === programSets(programFor(session)) ? null : now + slot.exercise.rest * 1000;
  return { ...state, active: { ...session, sets, restUntil } };
}

export function extendRest(state, now, seconds = 30) {
  const session = state.active;
  if (session?.restUntil == null) return state;
  const restUntil = Math.max(now, session.restUntil) + seconds * 1000;
  return { ...state, active: { ...session, restUntil } };
}

export function skipRest(state) {
  if (!state.active) return state;
  return { ...state, active: { ...state.active, restUntil: null } };
}

export function undoSet(state) {
  if (!state.active?.sets.length) return state;
  return { ...state, active: { ...state.active, sets: state.active.sets.slice(0, -1), restUntil: null } };
}

export function finishSession(state, now) {
  if (!state.active) return state;
  const history = state.active.sets.length
    ? [...state.history, { program: programFor(state.active).name, startedAt: state.active.startedAt, endedAt: now, sets: state.active.sets }]
    : state.history;
  return { active: null, history };
}

export function remainingSeconds(deadline, now) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}
