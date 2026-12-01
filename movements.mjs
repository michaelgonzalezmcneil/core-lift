import { libraryFigure } from "./library-art.mjs";
import { movementLibrary } from "./library.mjs";

// Each drawing is authored on a 100 × 80 grid. Pose lines are torso, arm(s),
// and leg(s), with equipment in the accent color.
const figures = [
  { name: "Bench press", poses: [
    { head: [21, 39], body: ["28,45 61,49 73,56 72,72", "36,45 43,56 49,34"], gear: ["16,51 65,51 65,72", "24,51 24,72"], load: ["38,34 61,34", "42,30 42,38", "57,30 57,38"] },
    { head: [21, 39], body: ["28,45 61,49 73,56 72,72", "36,45 43,29 49,13"], gear: ["16,51 65,51 65,72", "24,51 24,72"], load: ["37,13 61,13", "41,9 41,17", "57,9 57,17"] },
  ] },
  { name: "Dumbbell row", poses: [
    { head: [26, 26], body: ["32,31 65,36 77,51 77,71", "44,34 42,53 40,66", "34,34 27,51"], gear: ["14,52 35,52", "21,52 21,71"], load: ["33,66 47,66", "35,62 35,70", "45,62 45,70"] },
    { head: [26, 26], body: ["32,31 65,36 77,51 77,71", "44,34 59,28 61,45", "34,34 27,51"], gear: ["14,52 35,52", "21,52 21,71"], load: ["54,45 68,45", "56,41 56,49", "66,41 66,49"] },
  ] },
  { name: "Goblet squat", poses: [
    { head: [49, 19], body: ["49,27 47,48 57,61 54,72 65,72", "47,48 39,60 37,72 45,72", "48,32 60,39 64,30"], load: ["59,29 70,29", "64,25 64,34"] },
    { head: [48, 31], body: ["47,39 38,56 60,57 53,72 63,72", "38,56 46,61 36,72 44,72", "45,43 59,47 64,38"], load: ["59,38 69,38", "64,34 64,43"] },
  ] },
  { name: "Overhead press", poses: [
    { head: [50, 28], body: ["50,36 50,54 41,72", "50,54 59,72", "44,37 34,44 31,30", "56,37 66,44 69,30"], load: ["24,29 38,29", "26,25 26,33", "36,25 36,33", "62,29 76,29", "64,25 64,33", "74,25 74,33"] },
    { head: [50, 28], body: ["50,36 50,54 41,72", "50,54 59,72", "44,37 39,22 36,9", "56,37 61,22 64,9"], load: ["29,9 43,9", "31,5 31,13", "41,5 41,13", "57,9 71,9", "59,5 59,13", "69,5 69,13"] },
  ] },
  { name: "Push-up", poses: [
    { head: [26, 34], body: ["33,40 55,47 74,54 88,63", "36,41 35,52 34,64"], gear: ["14,67 95,67"] },
    { head: [25, 53], body: ["32,57 54,58 74,60 88,63", "36,57 46,54 34,64"], gear: ["14,67 95,67"] },
  ] },
  { name: "Lat pulldown", poses: [
    { head: [50, 33], body: ["50,41 50,56 65,56 67,71", "43,42 36,28 31,15", "57,42 64,28 69,15"], gear: ["50,3 50,15", "43,59 58,59 58,72"], load: ["27,15 73,15"] },
    { head: [50, 33], body: ["50,41 50,56 65,56 67,71", "43,43 33,48 31,39", "57,43 67,48 69,39"], gear: ["50,3 50,39", "43,59 58,59 58,72"], load: ["27,39 73,39"] },
  ] },
  { name: "Dumbbell curl", poses: [
    { head: [47, 19], body: ["47,27 48,49 49,71 59,71", "43,33 43,46 44,59"], load: ["37,59 51,59", "39,55 39,63", "49,55 49,63"] },
    { head: [47, 19], body: ["47,27 48,49 49,71 59,71", "43,33 43,46 56,34"], load: ["49,34 63,34", "51,30 51,38", "61,30 61,38"] },
  ] },
  { name: "Romanian deadlift", poses: [
    { head: [49, 17], body: ["48,25 47,46 46,59 45,72 56,72", "47,30 50,43 54,52"], load: ["46,52 62,52", "49,48 49,56", "59,48 59,56"] },
    { head: [68, 37], body: ["61,42 36,40 43,56 45,72 56,72", "57,42 56,55 55,64"], load: ["47,64 63,64", "50,60 50,68", "60,60 60,68"] },
  ] },
  { name: "Reverse lunge", poses: [
    { head: [48, 17], body: ["48,25 48,47 56,61 57,72 65,72", "48,47 42,61 39,72 45,72", "47,31 43,44 43,52"] },
    { head: [53, 28], body: ["53,36 51,55 69,55 68,72 77,72", "51,55 42,67 24,65 20,72", "52,42 48,54 48,61"] },
  ] },
];

function lines(context, list, color, width) {
  context.strokeStyle = color;
  context.lineWidth = width;
  for (const line of list ?? []) {
    const [first, ...rest] = line.split(" ").map((point) => point.split(",").map(Number));
    context.beginPath();
    context.moveTo(...first);
    for (const point of rest) context.lineTo(...point);
    context.stroke();
  }
}

export function figureFor(entry) {
  return entry.art === "legacy" ? figures.find(({ name }) => name === entry.name) : libraryFigure(entry);
}

function drawFigure(context, pose) {
  for (const [index, line] of pose.body.entries()) {
    const points = line.split(" ").map((point) => point.split(",").map(Number));
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1];
      const [endX, endY] = points[i];
      const length = Math.hypot(endX - x, endY - y);
      if (!length) continue;
      const torso = index === 0 && i === 1;
      const wide = torso ? 7 : i === 1 ? 3.9 : 3.1;
      const narrow = torso ? 5.2 : i === 1 ? 2.7 : 1.9;
      const nx = -(endY - y) / length;
      const ny = (endX - x) / length;
      context.beginPath();
      context.moveTo(x + nx * wide, y + ny * wide);
      const mx = (x + endX) / 2;
      const my = (y + endY) / 2;
      const fullness = wide * 1.24;
      const tx = (endX - x) / length;
      const ty = (endY - y) / length;
      context.quadraticCurveTo(mx + nx * fullness, my + ny * fullness, endX + nx * narrow, endY + ny * narrow);
      context.quadraticCurveTo(endX + tx * narrow, endY + ty * narrow, endX - nx * narrow, endY - ny * narrow);
      context.quadraticCurveTo(mx - nx * wide, my - ny * wide, x - nx * wide, y - ny * wide);
      context.quadraticCurveTo(x - tx * wide, y - ty * wide, x + nx * wide, y + ny * wide);
      context.closePath();
      context.fillStyle = torso ? "#d4dfda" : "#a9b8b0";
      context.fill();
      context.strokeStyle = "#607269";
      context.lineWidth = 0.6;
      context.stroke();
    }
  }
  const [hx, hy] = pose.head;
  context.beginPath();
  context.ellipse(hx, hy, 5.6, 6.6, 0, 0, Math.PI * 2);
  context.fillStyle = "#d4dfda";
  context.fill();
}

export function drawMovement(canvas) {
  const figure = canvas.dataset.libraryMovement === undefined
    ? figures[Number(canvas.dataset.movement)]
    : figureFor(movementLibrary[Number(canvas.dataset.libraryMovement)]);
  if (!figure) return;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.scale(2, 2);
  context.lineCap = "round";
  context.lineJoin = "round";
  figure.poses.forEach((pose, index) => {
    context.save();
    context.translate(index * 119, 0);
    lines(context, pose.gear, "#a5afab", 2);
    drawFigure(context, pose);
    lines(context, pose.load, "#ffffff", 2);
    context.restore();
  });
  lines(context, ["102,40 117,40", "112,35 117,40 112,45"], "#ceff72", 2);
}
