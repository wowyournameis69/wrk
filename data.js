// WRK — exercise library, programs and skill ladders.
// kind: "weight" (lbs × reps), "bw" (bodyweight reps, optional added lbs), "time" (seconds hold)
// start: beginner starting weight as a fraction of body weight (rounded to 5 lb), or a fixed number
// inc: how much to add when you hit the top of the rep range on every set

export const EXERCISES = {
  // Legs
  squat:        { name: "Back Squat", muscle: "Legs", kind: "weight", eq: ["barbell", "rack"], alt: ["front_squat", "goblet_squat", "leg_press", "bulgarian", "jump_squat"], inc: 10, start: 0.6, cue: "Brace hard, sit between your hips, drive the floor away." },
  front_squat:  { name: "Front Squat", muscle: "Legs", kind: "weight", eq: ["barbell", "rack"], alt: ["goblet_squat", "squat", "bulgarian"], inc: 5, start: 0.45, cue: "Elbows high, torso upright." },
  deadlift:     { name: "Deadlift", muscle: "Back / Legs", kind: "weight", eq: ["barbell"], alt: ["db_rdl", "rdl"], inc: 10, start: 0.8, cue: "Bar over mid-foot, push the floor, lock hips at top." },
  rdl:          { name: "Romanian Deadlift", muscle: "Hamstrings", kind: "weight", eq: ["barbell"], alt: ["db_rdl"], inc: 10, start: 0.6, cue: "Soft knees, hips back until hamstrings stretch." },
  bulgarian:    { name: "Bulgarian Split Squat (DB)", muscle: "Legs", kind: "weight", eq: ["dumbbell"], alt: ["goblet_squat", "jump_squat"], inc: 5, start: 0.1, cue: "Weight per hand. Front shin roughly vertical." },
  leg_press:    { name: "Leg Press", muscle: "Legs", kind: "weight", eq: ["leg_press"], alt: ["goblet_squat", "squat", "bulgarian"], inc: 10, start: 1.0, cue: "Full range, don't let your lower back round off the pad." },
  leg_curl:     { name: "Leg Curl", muscle: "Hamstrings", kind: "weight", eq: ["leg_curl"], alt: ["db_rdl", "rdl", "glute_bridge"], inc: 5, start: 0.3, cue: "Slow on the way down." },
  leg_ext:      { name: "Leg Extension", muscle: "Quads", kind: "weight", eq: ["leg_ext"], alt: ["goblet_squat", "bulgarian"], inc: 5, start: 0.3, cue: "Pause at the top." },
  calf_raise:   { name: "Standing Calf Raise", muscle: "Calves", kind: "weight", eq: ["calf"], alt: ["calf_bw"], inc: 10, start: 0.6, cue: "Full stretch at the bottom, 1s pause." },
  hip_thrust:   { name: "Hip Thrust", muscle: "Glutes", kind: "weight", eq: ["barbell", "bench"], alt: ["glute_bridge"], inc: 10, start: 0.6, cue: "Chin tucked, squeeze at the top." },
  jump_squat:   { name: "Jump Squat", muscle: "Power", kind: "bw", eq: [], alt: [], inc: 0, cue: "Explode up, land soft." },

  // Push
  bench:        { name: "Bench Press", muscle: "Chest", kind: "weight", eq: ["barbell", "bench"], alt: ["db_bench", "pushup"], inc: 5, start: 0.5, cue: "Shoulder blades pinned, bar to lower chest." },
  incline_db:   { name: "Incline DB Press", muscle: "Upper Chest", kind: "weight", eq: ["dumbbell", "bench"], alt: ["bench", "pushup"], inc: 5, start: 0.15, cue: "Weight per hand. 30° bench." },
  ohp:          { name: "Overhead Press", muscle: "Shoulders", kind: "weight", eq: ["barbell", "rack"], alt: ["db_shoulder", "pike_pushup"], inc: 5, start: 0.35, cue: "Glutes tight, press up and slightly back." },
  db_shoulder:  { name: "Seated DB Shoulder Press", muscle: "Shoulders", kind: "weight", eq: ["dumbbell"], alt: ["ohp", "pike_pushup"], inc: 5, start: 0.15, cue: "Weight per hand." },
  lat_raise:    { name: "Lateral Raise", muscle: "Side Delts", kind: "weight", eq: ["dumbbell"], alt: ["cable_lat"], inc: 5, start: 10, cue: "Lead with elbows, no swinging. This is what makes shoulders look wide." },
  cable_fly:    { name: "Cable Fly", muscle: "Chest", kind: "weight", eq: ["cable"], alt: ["db_fly", "pushup"], inc: 5, start: 15, cue: "Hug a tree, squeeze." },
  tricep_pd:    { name: "Tricep Pushdown", muscle: "Triceps", kind: "weight", eq: ["cable"], alt: ["db_skull", "diamond_pushup"], inc: 5, start: 30, cue: "Elbows pinned to your sides." },
  oh_ext:       { name: "Overhead Cable Extension", muscle: "Triceps", kind: "weight", eq: ["cable"], alt: ["db_oh_ext", "diamond_pushup"], inc: 5, start: 25, cue: "Big stretch behind the head." },
  dips:         { name: "Dips", muscle: "Chest / Triceps", kind: "bw", eq: ["dip_bar"], alt: ["bench_dip", "diamond_pushup"], inc: 5, cue: "Slight lean, shoulders below elbows." },
  pushup:       { name: "Push-ups", muscle: "Chest", kind: "bw", eq: [], alt: [], inc: 0, cue: "Body in one line, chest to the floor." },

  // Pull
  pullup:       { name: "Pull-ups", muscle: "Back", kind: "bw", eq: ["pullup_bar"], alt: ["lat_pd", "inverted_row", "db_row"], inc: 5, cue: "Dead hang to chin over bar. Use the assisted machine or a band if needed." },
  chinup:       { name: "Chin-ups", muscle: "Back / Biceps", kind: "bw", eq: ["pullup_bar"], alt: ["lat_pd", "inverted_row", "db_row"], inc: 5, cue: "Palms facing you, chest to bar." },
  lat_pd:       { name: "Lat Pulldown", muscle: "Back", kind: "weight", eq: ["lat_pulldown"], alt: ["pullup", "db_row"], inc: 5, start: 0.5, cue: "Pull elbows to your back pockets." },
  row:          { name: "Barbell Row", muscle: "Back", kind: "weight", eq: ["barbell"], alt: ["db_row", "cable_row", "inverted_row"], inc: 5, start: 0.45, cue: "Torso ~45°, bar to belly button." },
  cable_row:    { name: "Seated Cable Row", muscle: "Back", kind: "weight", eq: ["cable"], alt: ["db_row", "row", "inverted_row"], inc: 5, start: 0.5, cue: "Chest up, squeeze shoulder blades." },
  db_row:       { name: "One-Arm DB Row", muscle: "Back", kind: "weight", eq: ["dumbbell"], alt: ["row", "cable_row", "inverted_row"], inc: 5, start: 0.25, cue: "Pull to your hip." },
  face_pull:    { name: "Face Pull", muscle: "Rear Delts", kind: "weight", eq: ["cable"], alt: ["rear_fly", "db_rear_fly"], inc: 5, start: 25, cue: "Pull to forehead, thumbs back." },
  rear_fly:     { name: "Reverse Pec Deck", muscle: "Rear Delts", kind: "weight", eq: ["pec_deck"], alt: ["db_rear_fly", "face_pull"], inc: 5, start: 30, cue: "Arms long, lead with pinkies." },
  curl:         { name: "Barbell Curl", muscle: "Biceps", kind: "weight", eq: ["barbell"], alt: ["db_curl", "chinup"], inc: 5, start: 0.25, cue: "No swinging. Control the lowering." },
  hammer_curl:  { name: "Hammer Curl", muscle: "Biceps / Forearms", kind: "weight", eq: ["dumbbell"], alt: ["curl", "chinup"], inc: 5, start: 15, cue: "Weight per hand." },
  incline_curl: { name: "Incline DB Curl", muscle: "Biceps", kind: "weight", eq: ["dumbbell", "bench"], alt: ["db_curl", "curl"], inc: 5, start: 10, cue: "Arms hang behind you. Big stretch." },
  shrug:        { name: "DB Shrug", muscle: "Traps", kind: "weight", eq: ["dumbbell"], alt: [], inc: 5, start: 0.3, cue: "Straight up, pause." },

  // Core
  hlr:          { name: "Hanging Leg Raise", muscle: "Abs", kind: "bw", eq: ["pullup_bar"], alt: ["lying_leg_raise"], inc: 0, cue: "No swinging. Curl your pelvis up." },
  hkr:          { name: "Hanging Knee Raise", muscle: "Abs", kind: "bw", eq: ["pullup_bar"], alt: ["lying_leg_raise"], inc: 0, cue: "Knees to chest, slow down." },
  ab_wheel:     { name: "Ab Wheel Rollout", muscle: "Abs", kind: "bw", eq: ["ab_wheel"], alt: ["hollow_hold", "lying_leg_raise"], inc: 0, cue: "Ribs down, don't let hips sag." },
  cable_crunch: { name: "Cable Crunch", muscle: "Abs", kind: "weight", eq: ["cable"], alt: ["ab_wheel", "lying_leg_raise"], inc: 5, start: 50, cue: "Crunch ribs to hips, don't hinge at hips." },
  plank:        { name: "Plank", muscle: "Core", kind: "time", eq: [], alt: [], inc: 0, cue: "Squeeze glutes and quads." },
  lsit:         { name: "L-Sit Hold", muscle: "Core", kind: "time", eq: [], alt: [], inc: 0, cue: "On parallettes or dip bars. Tuck if needed." },
  dragon_flag:  { name: "Dragon Flag (negatives)", muscle: "Core", kind: "bw", eq: ["bench"], alt: ["lying_leg_raise"], inc: 0, cue: "Lower as slowly as you can. Keep a straight line from shoulders to toes." },
  dead_hang:    { name: "Dead Hang", muscle: "Grip", kind: "time", eq: ["pullup_bar"], alt: [], inc: 0, cue: "Relax shoulders, hold on." },
  pallof:       { name: "Pallof Press", muscle: "Core", kind: "weight", eq: ["cable"], alt: ["plank"], inc: 5, start: 20, cue: "Resist rotation." },

  // Alternatives (used automatically when your gym is missing something)
  goblet_squat:   { name: "Goblet Squat", muscle: "Legs", kind: "weight", eq: ["dumbbell"], alt: ["jump_squat"], inc: 5, start: 0.25, cue: "Hold one dumbbell at your chest, elbows inside knees." },
  db_rdl:         { name: "DB Romanian Deadlift", muscle: "Hamstrings", kind: "weight", eq: ["dumbbell"], alt: ["glute_bridge"], inc: 5, start: 0.2, cue: "Weight per hand. Hips back, dumbbells slide down your thighs." },
  glute_bridge:   { name: "Single-Leg Glute Bridge", muscle: "Glutes", kind: "bw", eq: [], alt: [], inc: 0, cue: "Drive through your heel, squeeze at the top." },
  calf_bw:        { name: "Single-Leg Calf Raise", muscle: "Calves", kind: "bw", eq: [], alt: [], inc: 0, cue: "On a step. Full stretch, pause at the top." },
  db_bench:       { name: "DB Bench Press", muscle: "Chest", kind: "weight", eq: ["dumbbell", "bench"], alt: ["pushup"], inc: 5, start: 0.2, cue: "Weight per hand. Shoulder blades pinned." },
  db_fly:         { name: "DB Fly", muscle: "Chest", kind: "weight", eq: ["dumbbell", "bench"], alt: ["pushup"], inc: 5, start: 10, cue: "Slight bend in elbows, big stretch." },
  pike_pushup:    { name: "Pike Push-ups", muscle: "Shoulders", kind: "bw", eq: [], alt: [], inc: 0, cue: "Hips high, head goes between your hands." },
  diamond_pushup: { name: "Diamond Push-ups", muscle: "Triceps", kind: "bw", eq: [], alt: [], inc: 0, cue: "Hands together under your chest, elbows back." },
  bench_dip:      { name: "Bench Dips", muscle: "Triceps", kind: "bw", eq: ["bench"], alt: ["diamond_pushup"], inc: 0, cue: "Hands on bench behind you, elbows straight back." },
  cable_lat:      { name: "Cable Lateral Raise", muscle: "Side Delts", kind: "weight", eq: ["cable"], alt: ["pike_pushup"], inc: 5, start: 10, cue: "Cable behind you, lead with the elbow." },
  db_skull:       { name: "DB Skull Crusher", muscle: "Triceps", kind: "weight", eq: ["dumbbell", "bench"], alt: ["diamond_pushup"], inc: 5, start: 15, cue: "Weight per hand. Elbows point at the ceiling." },
  db_oh_ext:      { name: "DB Overhead Extension", muscle: "Triceps", kind: "weight", eq: ["dumbbell"], alt: ["diamond_pushup"], inc: 5, start: 25, cue: "One dumbbell, both hands, deep stretch." },
  inverted_row:   { name: "Inverted Row", muscle: "Back", kind: "bw", eq: ["barbell", "rack"], alt: [], inc: 0, cue: "Bar in the rack at hip height, body straight, chest to bar." },
  db_rear_fly:    { name: "DB Rear Delt Fly", muscle: "Rear Delts", kind: "weight", eq: ["dumbbell"], alt: [], inc: 5, start: 10, cue: "Bent over, arms long, squeeze shoulder blades." },
  db_curl:        { name: "DB Curl", muscle: "Biceps", kind: "weight", eq: ["dumbbell"], alt: ["chinup"], inc: 5, start: 15, cue: "Weight per hand. Turn pinkies up at the top." },
  lying_leg_raise:{ name: "Lying Leg Raise", muscle: "Abs", kind: "bw", eq: [], alt: [], inc: 0, cue: "Lower back pressed down, slow on the way down." },
  hollow_hold:    { name: "Hollow Body Hold", muscle: "Core", kind: "time", eq: [], alt: [], inc: 0, cue: "Lower back glued to the floor, arms and legs long." },
  burpee:         { name: "Burpees", muscle: "Conditioning", kind: "bw", eq: [], alt: [], inc: 0, cue: "Chest to floor, jump at the top. Keep a steady pace." },
  mountain_climber:{ name: "Mountain Climbers", muscle: "Conditioning", kind: "time", eq: [], alt: [], inc: 0, cue: "Hips low, drive knees fast." },
};

// Day templates. Each item: [exerciseId, sets, repLow, repHigh]  (for "time", reps = seconds)
const D = {
  // Full body (3 days)
  fbA: { name: "Full Body A", focus: "Squat · Bench · Pull-ups", items: [
    ["squat", 3, 5, 8], ["bench", 3, 6, 10], ["pullup", 3, 5, 12], ["row", 3, 8, 12], ["lat_raise", 3, 12, 20], ["hlr", 3, 8, 15] ],
    finisher: "Jump rope: 10 × 30s on / 30s off" },
  fbB: { name: "Full Body B", focus: "Deadlift · Press · Dips", items: [
    ["deadlift", 3, 4, 6], ["ohp", 3, 6, 10], ["chinup", 3, 5, 12], ["dips", 3, 6, 15], ["face_pull", 3, 12, 20], ["ab_wheel", 3, 6, 12] ],
    finisher: "Bag work or shadowboxing: 5 × 2 min rounds" },
  fbC: { name: "Full Body C", focus: "Single-leg · Incline · Arms", items: [
    ["bulgarian", 3, 8, 12], ["incline_db", 3, 8, 12], ["lat_pd", 3, 8, 12], ["cable_row", 3, 10, 15], ["lat_raise", 3, 12, 20], ["curl", 2, 8, 12], ["tricep_pd", 2, 10, 15], ["lsit", 3, 10, 30] ],
    finisher: "Sprints or bike: 8 × 20s hard / 40s easy" },

  // Upper / Lower (4 days)
  upA: { name: "Upper A — Strength", focus: "Bench · Row · Pull-ups", items: [
    ["bench", 4, 5, 8], ["row", 4, 6, 10], ["ohp", 3, 6, 10], ["pullup", 3, 5, 12], ["lat_raise", 3, 12, 20], ["hlr", 3, 8, 15] ],
    finisher: "Jump rope: 10 min, steady" },
  loA: { name: "Lower A — Strength", focus: "Squat · RDL", items: [
    ["squat", 4, 5, 8], ["rdl", 3, 6, 10], ["leg_press", 3, 10, 15], ["calf_raise", 4, 10, 15], ["ab_wheel", 3, 6, 12] ],
    finisher: "Bike or rower: 8 × 20s hard / 40s easy" },
  upB: { name: "Upper B — Aesthetic", focus: "Shoulders · Arms · V-taper", items: [
    ["incline_db", 3, 8, 12], ["lat_pd", 3, 8, 12], ["dips", 3, 8, 15], ["cable_row", 3, 10, 15], ["lat_raise", 4, 12, 20], ["face_pull", 3, 12, 20], ["incline_curl", 3, 10, 15], ["oh_ext", 3, 10, 15] ],
    finisher: "Shadowboxing: 5 × 2 min rounds" },
  loB: { name: "Lower B — Athletic", focus: "Deadlift · Single-leg · Core", items: [
    ["deadlift", 3, 4, 6], ["bulgarian", 3, 8, 12], ["jump_squat", 3, 5, 8], ["leg_curl", 3, 10, 15], ["calf_raise", 3, 10, 15], ["dragon_flag", 3, 3, 8], ["plank", 2, 30, 60] ],
    finisher: "Hill or treadmill sprints: 6 × 15s" },

  // PPL pieces (5–6 days)
  push: { name: "Push", focus: "Chest · Shoulders · Triceps", items: [
    ["bench", 4, 5, 8], ["ohp", 3, 6, 10], ["incline_db", 3, 8, 12], ["lat_raise", 4, 12, 20], ["dips", 3, 8, 15], ["tricep_pd", 3, 10, 15], ["hlr", 3, 8, 15] ],
    finisher: "Jump rope: 10 × 30s on / 30s off" },
  pull: { name: "Pull", focus: "Back · Rear Delts · Biceps", items: [
    ["pullup", 4, 5, 12], ["row", 3, 6, 10], ["lat_pd", 3, 8, 12], ["face_pull", 3, 12, 20], ["rear_fly", 2, 12, 20], ["curl", 3, 8, 12], ["hammer_curl", 2, 10, 15], ["dead_hang", 2, 30, 60] ],
    finisher: "Rower: 5 × 250m" },
  legs: { name: "Legs", focus: "Squat · Hamstrings · Core", items: [
    ["squat", 4, 5, 8], ["rdl", 3, 6, 10], ["bulgarian", 3, 8, 12], ["leg_curl", 3, 10, 15], ["calf_raise", 4, 10, 15], ["ab_wheel", 3, 6, 12], ["lsit", 3, 10, 30] ],
    finisher: "Bike sprints: 8 × 20s hard / 40s easy" },
  upper: { name: "Upper — Aesthetic", focus: "V-taper · Arms", items: [
    ["incline_db", 3, 8, 12], ["chinup", 3, 6, 12], ["db_shoulder", 3, 8, 12], ["cable_row", 3, 10, 15], ["lat_raise", 4, 12, 20], ["cable_fly", 2, 12, 15], ["incline_curl", 3, 10, 15], ["oh_ext", 3, 10, 15] ],
    finisher: "Shadowboxing: 5 × 2 min rounds" },
  lower: { name: "Lower — Athletic", focus: "Deadlift · Power · Core", items: [
    ["deadlift", 3, 4, 6], ["front_squat", 3, 6, 10], ["jump_squat", 3, 5, 8], ["hip_thrust", 3, 8, 12], ["calf_raise", 3, 10, 15], ["dragon_flag", 3, 3, 8], ["cable_crunch", 3, 10, 15] ],
    finisher: "Hill or treadmill sprints: 6 × 15s" },
};

export const DAYS = D;

export const PROGRAMS = {
  3: { name: "Full Body ×3", note: "Best place to start. Every muscle 3× a week, plenty of recovery.", rotation: ["fbA", "fbB", "fbC"] },
  4: { name: "Upper / Lower ×4", note: "Strength days plus aesthetic days. Good balance of size, strength and conditioning.", rotation: ["upA", "loA", "upB", "loB"] },
  5: { name: "PPL + Upper / Lower", note: "Higher volume for faster muscle gain. Needs good sleep and food.", rotation: ["push", "pull", "legs", "upper", "lower"] },
  6: { name: "PPL ×2", note: "Advanced. Only do this once 4–5 days feels easy to recover from.", rotation: ["push", "pull", "legs", "upB", "loA", "upA"] },
};

export const CARDIO_TYPES = ["Run", "Jump rope", "HIIT", "Bag work", "Shadowboxing", "Bike", "Rower", "Sprints", "Walk", "Swim", "Martial arts", "Other"];

// Calisthenics skill ladders. Tap a rung to mark it achieved.
export const SKILLS = [
  { id: "pullup", name: "Pull-up", rungs: ["Dead hang 30s", "Scap pulls ×10", "Negatives ×5 (5s down)", "1 strict pull-up", "5 strict pull-ups", "10 strict pull-ups", "15 strict pull-ups", "Weighted +25 lb ×5", "Muscle-up"] },
  { id: "dip", name: "Dip", rungs: ["Bench dips ×15", "Negative dips ×5", "5 dips", "10 dips", "20 dips", "Weighted +25 lb ×8", "Ring dips ×10"] },
  { id: "pushup", name: "Push-up", rungs: ["Incline push-ups ×15", "10 push-ups", "25 push-ups", "40 push-ups", "Archer push-ups ×5/side", "Clap push-ups ×10", "One-arm push-up"] },
  { id: "core", name: "Hanging Core", rungs: ["Knee raises ×10", "Leg raises ×5", "Leg raises ×10", "Toes-to-bar ×5", "Toes-to-bar ×10", "Windshield wipers ×5/side"] },
  { id: "dragon", name: "Dragon Flag", rungs: ["Lying leg raises ×15", "Tuck dragon flag negatives ×5", "Full negatives ×5", "Tuck dragon flag ×5", "Straddle dragon flag ×3", "Full dragon flag ×5"] },
  { id: "lsit", name: "L-Sit", rungs: ["Tuck hold 10s", "Tuck hold 30s", "One-leg L 10s/side", "L-sit 10s", "L-sit 30s", "V-sit 5s"] },
  { id: "handstand", name: "Handstand", rungs: ["Wall plank 30s", "Chest-to-wall 30s", "Chest-to-wall 60s", "Freestanding 5s", "Freestanding 20s", "Wall HSPU ×5"] },
  { id: "lever", name: "Front Lever", rungs: ["Tuck 10s", "Advanced tuck 10s", "One-leg 5s/side", "Straddle 5s", "Full front lever 3s"] },
];

export const QUOTES = [
  "Absorb what is useful, discard what is useless.",
  "Be water.",
  "Don't count the days. Make the days count.",
  "Discipline beats motivation.",
  "Show up. Log it. Beat last time.",
  "Lean is earned in the kitchen, built in the gym.",
  "Small reps. Big years.",
];

// What a gym can have. Settings → My Gym lets you tick these.
export const EQUIPMENT = [
  ["barbell", "Barbell & plates"], ["rack", "Squat rack / power rack"], ["bench", "Adjustable bench"], ["dumbbell", "Dumbbells"],
  ["cable", "Cable machine"], ["lat_pulldown", "Lat pulldown"], ["leg_press", "Leg press"], ["leg_curl", "Leg curl machine"],
  ["leg_ext", "Leg extension machine"], ["calf", "Calf raise machine"], ["pec_deck", "Pec deck / rear delt machine"],
  ["pullup_bar", "Pull-up bar"], ["dip_bar", "Dip bars"], ["ab_wheel", "Ab wheel"],
];
export const GYM_PRESETS = {
  "Full gym": EQUIPMENT.map((e) => e[0]),
  "Home gym": ["barbell", "rack", "bench", "dumbbell", "pullup_bar", "dip_bar", "ab_wheel"],
  "Dumbbells only": ["dumbbell", "bench"],
  "Bodyweight": ["pullup_bar"],
};

// Hand-picked workouts for a lean, athletic, Bruce Lee–style physique.
// items: [exerciseId, sets, repLow, repHigh]
export const RECOMMENDED = [
  { id: "v_taper", name: "V-Taper Builder", tag: "Back & shoulder width", mins: 55,
    why: "Wide lats and capped delts make your waist look smaller. This is the single biggest lever for the look you want.",
    items: [["pullup", 4, 5, 12], ["lat_pd", 3, 8, 12], ["ohp", 3, 6, 10], ["lat_raise", 4, 12, 20], ["cable_row", 3, 10, 15], ["face_pull", 3, 12, 20]],
    finisher: "Jump rope: 10 × 30s on / 30s off" },
  { id: "six_pack", name: "Six-Pack Circuit", tag: "Abs & core", mins: 25,
    why: "Bruce Lee's midsection came from hard, slow core work like dragon flags and leg raises, not endless crunches.",
    items: [["hlr", 3, 8, 15], ["dragon_flag", 3, 3, 8], ["ab_wheel", 3, 6, 12], ["lsit", 3, 10, 30], ["cable_crunch", 3, 10, 15], ["hollow_hold", 2, 20, 45]],
    finisher: "" },
  { id: "cali_strength", name: "Calisthenics Strength", tag: "Bodyweight mastery", mins: 50,
    why: "Builds strength-to-weight and the dense, defined look you get from controlling your own body.",
    items: [["pullup", 4, 5, 12], ["dips", 4, 6, 15], ["pike_pushup", 3, 6, 12], ["inverted_row", 3, 8, 15], ["pushup", 3, 10, 25], ["lsit", 3, 10, 30], ["hlr", 3, 8, 15]],
    finisher: "Shadowboxing: 5 × 2 min rounds" },
  { id: "upper_chest", name: "Upper Chest & Shoulders", tag: "Aesthetic upper body", mins: 50,
    why: "A full upper chest and round shoulders give you the athletic frame in a T-shirt.",
    items: [["incline_db", 4, 8, 12], ["db_shoulder", 3, 8, 12], ["cable_fly", 3, 12, 15], ["lat_raise", 4, 12, 20], ["dips", 3, 8, 15], ["face_pull", 3, 12, 20]],
    finisher: "Bike: 8 × 20s hard / 40s easy" },
  { id: "arms_delts", name: "Arms & Delts", tag: "Arms & shoulder caps", mins: 45,
    why: "Lean, veiny forearms and sharp arms. High-rep work that's easy to recover from.",
    items: [["lat_raise", 4, 12, 20], ["incline_curl", 3, 10, 15], ["oh_ext", 3, 10, 15], ["hammer_curl", 3, 10, 15], ["tricep_pd", 3, 10, 15], ["rear_fly", 3, 12, 20]],
    finisher: "" },
  { id: "athletic_legs", name: "Athletic Legs & Power", tag: "Explosive lower body", mins: 50,
    why: "Fast, powerful legs without bulk. Jumps, single-leg work and hamstrings, like a fighter.",
    items: [["jump_squat", 4, 5, 8], ["front_squat", 3, 6, 10], ["bulgarian", 3, 8, 12], ["rdl", 3, 6, 10], ["calf_raise", 4, 10, 15], ["hollow_hold", 2, 20, 45]],
    finisher: "Hill or treadmill sprints: 6 × 15s" },
  { id: "shred", name: "Shred Circuit", tag: "Fat loss & conditioning", mins: 35,
    why: "Keeps your heart rate up while you train every muscle. Use it on extra days to get leaner.",
    items: [["goblet_squat", 3, 12, 15], ["pushup", 3, 10, 25], ["db_row", 3, 10, 15], ["burpee", 3, 10, 15], ["mountain_climber", 3, 30, 45], ["plank", 3, 30, 60]],
    finisher: "Jump rope: 5 min steady" },
  { id: "anywhere", name: "Anywhere Bodyweight", tag: "No equipment", mins: 30,
    why: "For days you can't get to the gym, like hotels, home or the park. Keeps the streak alive.",
    items: [["pushup", 4, 10, 25], ["pike_pushup", 3, 6, 12], ["jump_squat", 3, 8, 12], ["glute_bridge", 3, 10, 15], ["diamond_pushup", 3, 8, 15], ["lying_leg_raise", 3, 10, 20], ["hollow_hold", 2, 20, 45], ["burpee", 2, 10, 15]],
    finisher: "Shadowboxing: 3 × 3 min rounds" },
];

// Goal looks. rate = target body-weight change in lb/week, protein = grams per lb of body weight,
// waist = target waist as a fraction of height (null = no waist target), recs = recommended routines first.
export const LOOKS = [
  { id: "skinny", name: "Skinny", sub: "Slim, light, visible abs", rate: [-0.5, 0], protein: [0.7, 0.9], waist: 0.43,
    recs: ["shred", "six_pack", "anywhere", "cali_strength"],
    plan: "Stay light. Hold your weight or drop up to 0.5 lb a week. Lift 3× a week so what you lose is fat, not muscle, and add cardio 2–3× a week." },
  { id: "toned", name: "Toned", sub: "Lean with clear definition", rate: [-0.5, 0.25], protein: [0.8, 1.0], waist: 0.45,
    recs: ["six_pack", "upper_chest", "arms_delts", "shred"],
    plan: "Slow recomp: keep your weight within a few pounds while your lifts go up and your waist comes down. Higher reps (8–15) and a couple of short cardio finishers each week." },
  { id: "fit", name: "Fit", sub: "Healthy, balanced, in shape", rate: [-0.25, 0.25], protein: [0.7, 0.9], waist: 0.47,
    recs: ["anywhere", "athletic_legs", "v_taper", "shred"],
    plan: "Keep your weight steady and train everything: 3 lifting days plus 1–2 cardio sessions. Consistency beats intensity here." },
  { id: "athletic", name: "Athletic", sub: "Fast, explosive, shredded", rate: [-0.25, 0.25], protein: [0.8, 1.0], waist: 0.45,
    recs: ["athletic_legs", "cali_strength", "v_taper", "six_pack"],
    plan: "Recomp with power: keep weight steady, lift heavy for 3–8 reps, add jumps, sprints and calisthenics skills. More muscle on the same frame, sharper definition." },
  { id: "built", name: "Built", sub: "Big muscle, bodybuilder size", rate: [0.25, 0.5], protein: [0.9, 1.1], waist: 0.48,
    recs: ["v_taper", "upper_chest", "arms_delts", "athletic_legs"],
    plan: "Lean bulk: gain 0.25–0.5 lb a week with a small calorie surplus. Train each muscle twice a week for 8–12 reps, and keep your waist from running away." },
  { id: "strong", name: "Strong & thick", sub: "Powerlifter: big, heavy, strong", rate: [0.5, 1], protein: [0.9, 1.1], waist: null,
    recs: ["athletic_legs", "v_taper", "arms_delts", "upper_chest"],
    plan: "Eat to grow: gain 0.5–1 lb a week and chase heavy squats, bench and deadlifts in the 3–6 rep range. Strength is the scoreboard, not your waist." },
];
