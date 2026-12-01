export const muscleLabels = {
  chest: "Chest", delts: "Shoulders", triceps: "Triceps", biceps: "Biceps",
  forearms: "Forearms", lats: "Lats", upperBack: "Upper back", rearDelts: "Rear shoulders",
  traps: "Traps", quads: "Quads", glutes: "Glutes", hamstrings: "Hamstrings",
  hipAbductors: "Outer hips", adductors: "Inner thighs", calves: "Calves",
};

// Right-side contour and muscle bellies, drawn bilaterally around x=0.
const halfBody = "M0 26 L6 26 Q7 31 13 33 Q24 33 28 42 Q30 48 29 56 L34 69 Q39 76 41 91 L45 103 Q45 109 41 110 L36 102 L34 95 Q29 87 25 74 L19 59 Q18 68 16 74 Q20 83 19 95 L17 115 Q18 120 15 129 Q16 145 12 153 L13 162 L17 167 Q17 170 7 170 L3 166 L5 152 Q4 139 7 127 L5 119 L1 95 L0 91 Z";
const regions = {
  front: {
    chest: ["M1 39 Q8 34 16 36 Q22 39 19 47 L14 53 Q6 54 1 49 Z"],
    delts: ["M18 36 Q25 36 28 43 L28 51 Q24 54 21 51 Q23 43 18 36 Z"],
    biceps: ["M22 53 Q27 51 28 55 Q30 63 31 70 L27 73 Q23 64 22 53 Z"],
    forearms: ["M28 75 L32 72 Q36 77 39 89 L40 96 L37 97 Q30 85 28 75 Z"],
    quads: [
      "M5 84 Q9 81 14 79 Q19 84 17 96 L14 114 L10 117 Q9 108 9 99 Z",
      "M2 90 Q7 93 9 104 L9 115 Q7 119 6 113 Z",
    ],
    adductors: ["M2 91 L7 95 L10 107 L7 111 Z"],
    calves: ["M8 125 Q13 127 13 135 L11 150 L8 155 L7 148 Z"],
    hipAbductors: ["M13 73 Q19 75 19 85 L18 91 L15 87 L11 80 Z"],
    neutral: ["M1 54 Q7 56 14 55 L13 69 L7 77 L1 75 Z", "M2 77 L7 79 L13 74 Q12 84 3 90 Z"],
  },
  back: {
    traps: ["M1 27 L8 32 L18 37 L13 45 L7 45 L1 57 Z"],
    upperBack: ["M2 46 L8 44 L17 44 L18 51 Q14 56 8 61 L3 61 Z"],
    lats: ["M7 61 Q14 57 18 51 L19 60 L15 73 L8 77 L6 68 Z"],
    rearDelts: ["M18 36 Q25 36 28 43 L28 52 Q24 54 20 50 L17 46 Z"],
    delts: ["M18 36 Q25 36 28 43 L28 52 Q24 54 20 50 L17 46 Z"],
    triceps: ["M22 53 Q28 51 29 57 L32 70 L27 73 L23 64 Z"],
    forearms: ["M28 75 L32 72 Q36 77 39 89 L40 96 L37 97 Q30 85 28 75 Z"],
    glutes: ["M2 77 Q8 72 15 74 L18 83 Q17 91 10 93 Q5 93 2 89 Z"],
    hipAbductors: ["M13 73 Q19 75 19 85 L18 91 L15 87 L11 80 Z"],
    hamstrings: ["M5 96 Q10 96 15 92 L17 94 L15 114 L11 122 L8 119 Z"],
    calves: ["M8 125 Q12 122 15 127 Q16 136 12 145 L10 151 L7 147 Q6 135 8 125 Z"],
    neutral: ["M1 64 L4 61 L6 69 L6 76 L1 73 Z"],
  },
};

function paint(context, path, fill, stroke = "#818c87") {
  const shape = new Path2D(path);
  context.fillStyle = fill;
  context.fill(shape);
  context.strokeStyle = stroke;
  context.lineWidth = 0.75;
  context.stroke(shape);
}

export function drawAnatomy(canvas, groups) {
  const context = canvas.getContext("2d");
  if (!context) return;
  for (const [index, view] of ["front", "back"].entries()) {
    context.save();
    context.translate(99 + index * 182, 5);
    context.scale(1.02, 1.02);
    paint(context, "M0 3 Q11 3 11 15 Q9 27 0 27 Q-9 27 -11 15 Q-11 3 0 3 Z", "#485751");
    for (const side of [1, -1]) {
      context.save();
      context.scale(side, 1);
      paint(context, halfBody, "#42504a");
      for (const [group, paths] of Object.entries(regions[view])) {
        if (groups.includes(group)) continue;
        for (const path of paths) paint(context, path, "#53645d", "#333e39");
      }
      for (const group of groups) {
        for (const path of regions[view][group] ?? []) paint(context, path, "#d4ff75", "#273e19");
      }
      context.restore();
    }
    context.restore();
  }
}
