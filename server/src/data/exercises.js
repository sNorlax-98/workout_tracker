// Seed library of common exercises. Auto-loaded on first server start if the
// Exercise collection is empty. Fields: name, category, bodyPart, equipment, instructions.
const exercises = [
  // ---- Chest ----
  { name: 'Bench Press (Barbell)', category: 'strength', bodyPart: 'chest', equipment: 'barbell', instructions: 'Lie on a flat bench, lower the bar to mid-chest, then press up to full arm extension.' },
  { name: 'Bench Press (Dumbbell)', category: 'strength', bodyPart: 'chest', equipment: 'dumbbell', instructions: 'Press both dumbbells from chest level up until arms are fully extended.' },
  { name: 'Incline Bench Press (Dumbbell)', category: 'strength', bodyPart: 'chest', equipment: 'dumbbell', instructions: 'Set bench to ~30-45 degrees and press dumbbells from upper-chest level.' },
  { name: 'Incline Bench Press (Barbell)', category: 'strength', bodyPart: 'chest', equipment: 'barbell', instructions: 'Press a barbell from upper-chest on an incline bench.' },
  { name: 'Chest Press (Machine)', category: 'strength', bodyPart: 'chest', equipment: 'machine', instructions: 'Push the handles forward until arms are extended, then control the return.' },
  { name: 'Pec Deck', category: 'strength', bodyPart: 'chest', equipment: 'machine', instructions: 'Sit tall and squeeze the pads together in front of your chest.' },
  { name: 'Cable Fly', category: 'strength', bodyPart: 'chest', equipment: 'cable', instructions: 'With arms out wide, bring the cables together in front of your chest in a hugging motion.' },
  { name: 'Push-Up', category: 'strength', bodyPart: 'chest', equipment: 'bodyweight', instructions: 'Lower your chest to the floor keeping a straight line from head to heels, then push back up.' },
  { name: 'Dips (Chest)', category: 'strength', bodyPart: 'chest', equipment: 'bodyweight', instructions: 'Lower your body on parallel bars, leaning slightly forward, then press back up.' },

  // ---- Back ----
  { name: 'Deadlift', category: 'strength', bodyPart: 'back', equipment: 'barbell', instructions: 'Hinge at the hips, grip the bar, and stand up while keeping your back neutral.' },
  { name: 'Romanian Deadlift', category: 'strength', bodyPart: 'back', equipment: 'barbell', instructions: 'With a slight knee bend, push your hips back and lower the bar down your legs.' },
  { name: 'Pull-Up', category: 'strength', bodyPart: 'back', equipment: 'bodyweight', instructions: 'Hang from a bar and pull your chin over it, driving your elbows down.' },
  { name: 'Chin-Up', category: 'strength', bodyPart: 'back', equipment: 'bodyweight', instructions: 'Pull-up with an underhand grip to target the biceps and lats.' },
  { name: 'Lat Pulldown', category: 'strength', bodyPart: 'back', equipment: 'cable', instructions: 'Pull the bar down to your collarbone while keeping your torso still.' },
  { name: 'Bent-Over Row (Barbell)', category: 'strength', bodyPart: 'back', equipment: 'barbell', instructions: 'Hinge forward with a flat back and row the bar to your lower ribs.' },
  { name: 'Seated Cable Row', category: 'strength', bodyPart: 'back', equipment: 'cable', instructions: 'Pull the handle to your stomach while keeping your chest up and back straight.' },
  { name: 'One-Arm Dumbbell Row', category: 'strength', bodyPart: 'back', equipment: 'dumbbell', instructions: 'With one knee and hand on a bench, row the dumbbell to your hip.' },
  { name: 'T-Bar Row', category: 'strength', bodyPart: 'back', equipment: 'other', instructions: 'Hinge forward and row the T-bar up toward your chest.' },
  { name: 'Face Pull', category: 'strength', bodyPart: 'back', equipment: 'cable', instructions: 'Pull the rope toward your face, flaring your elbows outward.' },
  { name: 'Back Extension', category: 'strength', bodyPart: 'back', equipment: 'bodyweight', instructions: 'Hinge at the hips on a back-extension bench and raise your torso to parallel.' },

  // ---- Shoulders ----
  { name: 'Overhead Press (Barbell)', category: 'strength', bodyPart: 'shoulders', equipment: 'barbell', instructions: 'Press the bar overhead from shoulder level to full arm extension.' },
  { name: 'Overhead Press (Dumbbell)', category: 'strength', bodyPart: 'shoulders', equipment: 'dumbbell', instructions: 'Press dumbbells from shoulders to overhead, keeping your core braced.' },
  { name: 'Lateral Raise', category: 'strength', bodyPart: 'shoulders', equipment: 'dumbbell', instructions: 'Raise dumbbells out to your sides until arms are parallel to the floor.' },
  { name: 'Rear Delt Fly', category: 'strength', bodyPart: 'shoulders', equipment: 'dumbbell', instructions: 'Hinge forward and raise dumbbells out to the sides with a slight elbow bend.' },
  { name: 'Front Raise', category: 'strength', bodyPart: 'shoulders', equipment: 'dumbbell', instructions: 'Raise dumbbells straight in front of you to shoulder height.' },
  { name: 'Arnold Press', category: 'strength', bodyPart: 'shoulders', equipment: 'dumbbell', instructions: 'Rotate palms inward as you press, then rotate back on the way down.' },
  { name: 'Smith Machine Shoulder Press', category: 'strength', bodyPart: 'shoulders', equipment: 'machine', instructions: 'Press the bar on a fixed path from shoulder height to overhead.' },

  // ---- Biceps ----
  { name: 'Barbell Curl', category: 'strength', bodyPart: 'biceps', equipment: 'barbell', instructions: 'Curl the bar up while keeping your elbows pinned to your sides.' },
  { name: 'Dumbbell Curl', category: 'strength', bodyPart: 'biceps', equipment: 'dumbbell', instructions: 'Curl dumbbells up with elbows pinned, avoiding swing.' },
  { name: 'Hammer Curl', category: 'strength', bodyPart: 'biceps', equipment: 'dumbbell', instructions: 'Curl with a neutral (palms-facing) grip.' },
  { name: 'Preacher Curl', category: 'strength', bodyPart: 'biceps', equipment: 'barbell', instructions: 'Curl the bar on a preacher bench, keeping your upper arms on the pad.' },
  { name: 'Cable Curl', category: 'strength', bodyPart: 'biceps', equipment: 'cable', instructions: 'Curl the cable bar up from a low pulley, keeping elbows fixed.' },
  { name: 'Concentration Curl', category: 'strength', bodyPart: 'biceps', equipment: 'dumbbell', instructions: 'Sitting with your elbow braced on the inner thigh, curl the dumbbell up.' },

  // ---- Triceps ----
  { name: 'Triceps Pushdown', category: 'strength', bodyPart: 'triceps', equipment: 'cable', instructions: 'Press the bar down to full arm extension, keeping elbows at your sides.' },
  { name: 'Skull Crusher', category: 'strength', bodyPart: 'triceps', equipment: 'barbell', instructions: 'Lower the bar toward your forehead with elbows fixed, then extend back up.' },
  { name: 'Overhead Triceps Extension', category: 'strength', bodyPart: 'triceps', equipment: 'dumbbell', instructions: 'Hold a dumbbell overhead and lower it behind your head, then extend.' },
  { name: 'Close-Grip Bench Press', category: 'strength', bodyPart: 'triceps', equipment: 'barbell', instructions: 'Bench press with a narrow grip to emphasize the triceps.' },
  { name: 'Dips (Triceps)', category: 'strength', bodyPart: 'triceps', equipment: 'bodyweight', instructions: 'Keep your torso upright and push down into the bars to extend your arms.' },
  { name: 'Rope Pushdown', category: 'strength', bodyPart: 'triceps', equipment: 'cable', instructions: 'Press the rope down and split it apart at full extension.' },

  // ---- Forearms ----
  { name: 'Wrist Curl', category: 'strength', bodyPart: 'forearms', equipment: 'barbell', instructions: 'Rest forearms on thighs and curl the bar using only the wrists.' },
  { name: 'Farmer\'s Walk', category: 'strength', bodyPart: 'forearms', equipment: 'dumbbell', instructions: 'Carry heavy dumbbells in each hand while walking upright for distance.' },

  // ---- Legs ----
  { name: 'Squat (Barbell)', category: 'strength', bodyPart: 'legs', equipment: 'barbell', instructions: 'Squat down until your thighs are at least parallel to the floor, then stand back up.' },
  { name: 'Front Squat', category: 'strength', bodyPart: 'legs', equipment: 'barbell', instructions: 'Hold the bar across your front delts and squat while keeping your torso upright.' },
  { name: 'Goblet Squat', category: 'strength', bodyPart: 'legs', equipment: 'dumbbell', instructions: 'Hold a dumbbell at your chest and squat down, keeping your chest tall.' },
  { name: 'Leg Press', category: 'strength', bodyPart: 'legs', equipment: 'machine', instructions: 'Press the platform away using your legs, then control it back down.' },
  { name: 'Leg Extension', category: 'strength', bodyPart: 'legs', equipment: 'machine', instructions: 'Extend your legs to straighten the knees against the pad.' },
  { name: 'Leg Curl (Machine)', category: 'strength', bodyPart: 'legs', equipment: 'machine', instructions: 'Curl your heels toward your glutes against the pad.' },
  { name: 'Hack Squat', category: 'strength', bodyPart: 'legs', equipment: 'machine', instructions: 'Squat on a sled at a fixed angle, keeping feet shoulder-width.' },
  { name: 'Bulgarian Split Squat', category: 'strength', bodyPart: 'legs', equipment: 'dumbbell', instructions: 'With one foot behind you on a bench, lower into a lunge and drive back up.' },
  { name: 'Walking Lunge', category: 'strength', bodyPart: 'legs', equipment: 'dumbbell', instructions: 'Step forward into a lunge, then step the back leg through and repeat.' },
  { name: 'Calf Raise (Standing)', category: 'strength', bodyPart: 'legs', equipment: 'machine', instructions: 'Rise onto your toes and slowly lower back down.' },
  { name: 'Calf Raise (Seated)', category: 'strength', bodyPart: 'legs', equipment: 'machine', instructions: 'Press the pads up with your toes from a seated position.' },

  // ---- Glutes ----
  { name: 'Hip Thrust', category: 'strength', bodyPart: 'glutes', equipment: 'barbell', instructions: 'Drive your hips up against the bar until your body forms a straight line.' },
  { name: 'Glute Bridge', category: 'strength', bodyPart: 'glutes', equipment: 'bodyweight', instructions: 'Lying on your back, squeeze your glutes to lift your hips.' },
  { name: 'Cable Kickback', category: 'strength', bodyPart: 'glutes', equipment: 'cable', instructions: 'Kick your leg straight back against the cable, squeezing the glute.' },
  { name: 'Sumo Deadlift', category: 'strength', bodyPart: 'glutes', equipment: 'barbell', instructions: 'Wide stance with toes out; deadlift while keeping your knees tracking over toes.' },
  { name: 'Abduction (Machine)', category: 'strength', bodyPart: 'glutes', equipment: 'machine', instructions: 'Push your knees outward against the pads.' },

  // ---- Core ----
  { name: 'Plank', category: 'strength', bodyPart: 'core', equipment: 'bodyweight', instructions: 'Hold a straight-line position on your forearms and toes, bracing your core.' },
  { name: 'Crunch', category: 'strength', bodyPart: 'core', equipment: 'bodyweight', instructions: 'Curl your shoulders off the floor using your abdominals.' },
  { name: 'Hanging Leg Raise', category: 'strength', bodyPart: 'core', equipment: 'bodyweight', instructions: 'Hang from a bar and raise your legs to at least hip height.' },
  { name: 'Cable Crunch', category: 'strength', bodyPart: 'core', equipment: 'cable', instructions: 'Kneel and crunch the cable rope down toward your thighs.' },
  { name: 'Russian Twist', category: 'strength', bodyPart: 'core', equipment: 'bodyweight', instructions: 'Sitting with feet raised, rotate your torso side to side.' },
  { name: 'Ab Wheel Rollout', category: 'strength', bodyPart: 'core', equipment: 'other', instructions: 'Roll the wheel out from your knees while keeping your core braced.' },
  { name: 'Sit-Up', category: 'strength', bodyPart: 'core', equipment: 'bodyweight', instructions: 'Lie down and sit up, curling your spine.' },
  { name: 'Lying Leg Raise', category: 'strength', bodyPart: 'core', equipment: 'bodyweight', instructions: 'Lying on your back, raise straight legs to vertical and lower slowly.' },

  // ---- Full body ----
  { name: 'Clean', category: 'strength', bodyPart: 'full body', equipment: 'barbell', instructions: 'Explosively pull the bar from the floor to your shoulders.' },
  { name: 'Power Clean', category: 'strength', bodyPart: 'full body', equipment: 'barbell', instructions: 'Explosively pull the bar to your shoulders and stand up tall.' },
  { name: 'Snatch', category: 'strength', bodyPart: 'full body', equipment: 'barbell', instructions: 'Explosively pull the bar overhead in one motion.' },
  { name: 'Burpee', category: 'strength', bodyPart: 'full body', equipment: 'bodyweight', instructions: 'Squat down, kick to a plank, do a push-up, jump back and stand up.' },
  { name: 'Kettlebell Swing', category: 'strength', bodyPart: 'full body', equipment: 'kettlebell', instructions: 'Hinge at the hips and swing the kettlebell to chest height.' },
  { name: 'Turkish Get-Up', category: 'strength', bodyPart: 'full body', equipment: 'kettlebell', instructions: 'From lying with a kettlebell overhead, stand up while keeping it locked out.' },
  { name: 'Thruster', category: 'strength', bodyPart: 'full body', equipment: 'barbell', instructions: 'Front squat, then drive up into an overhead press in one motion.' },

  // ---- Cardio ----
  { name: 'Running (Treadmill)', category: 'cardio', bodyPart: 'cardio', equipment: 'machine', instructions: 'Run at a steady or interval pace on the treadmill.' },
  { name: 'Running (Outdoor)', category: 'cardio', bodyPart: 'cardio', equipment: 'other', instructions: 'Run outdoors at a comfortable pace.' },
  { name: 'Cycling (Stationary)', category: 'cardio', bodyPart: 'cardio', equipment: 'machine', instructions: 'Cycle at a steady or interval intensity.' },
  { name: 'Rowing Machine', category: 'cardio', bodyPart: 'cardio', equipment: 'machine', instructions: 'Row with a smooth drive-and-return rhythm.' },
  { name: 'Stair Climber', category: 'cardio', bodyPart: 'cardio', equipment: 'machine', instructions: 'Climb steps at a steady pace on the stair machine.' },
  { name: 'Jump Rope', category: 'cardio', bodyPart: 'cardio', equipment: 'other', instructions: 'Jump rope at a steady or interval pace.' },
  { name: 'Elliptical', category: 'cardio', bodyPart: 'cardio', equipment: 'machine', instructions: 'Use the elliptical at a steady or interval intensity.' },
  { name: 'Sprint Intervals', category: 'cardio', bodyPart: 'cardio', equipment: 'other', instructions: 'Alternate hard sprints with easy recovery.' },

  // ---- Mobility / stretch ----
  { name: 'Cat-Cow', category: 'mobility', bodyPart: 'core', equipment: 'bodyweight', instructions: 'Alternate between arching and rounding your back on all fours.' },
  { name: 'World\'s Greatest Stretch', category: 'mobility', bodyPart: 'full body', equipment: 'bodyweight', instructions: 'In a deep lunge, rotate your torso and reach toward the ceiling.' },
  { name: 'Shoulder Dislocate', category: 'mobility', bodyPart: 'shoulders', equipment: 'band', instructions: 'Hold a band wide and pass it over your head and behind your body.' },
  { name: 'Hip Flexor Stretch', category: 'stretch', bodyPart: 'legs', equipment: 'bodyweight', instructions: 'In a lunge position, push your hips forward to stretch the rear hip.' },
  { name: 'Hamstring Stretch', category: 'stretch', bodyPart: 'legs', equipment: 'bodyweight', instructions: 'Hinge forward over one extended leg to stretch the hamstring.' },
  { name: 'Child\'s Pose', category: 'stretch', bodyPart: 'back', equipment: 'bodyweight', instructions: 'Kneel and reach forward with arms extended to stretch the back.' },
];

export default exercises;
