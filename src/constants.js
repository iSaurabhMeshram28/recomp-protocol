export const SK = { entries:"recomp-entries-v2", sessions:"recomp-sessions-v2", templates:"recomp-templates-v1", meals:"recomp-meals-v1", profile:"recomp-profile" };

/* ── DEFAULT WORKOUT TEMPLATES ── */
export const DEFAULT_TEMPLATES = [
  { id:"push-a", name:"PUSH A", label:"Monday", focus:"Chest · Shoulders · Triceps",
    exercises:[
      {id:"db-bench",name:"DB Bench Press",sets:4,reps:"8-10",rest:90,notes:"Control negative, 2s down"},
      {id:"incline-press",name:"Incline DB Press",sets:3,reps:"10-12",rest:75,notes:"30° incline"},
      {id:"shoulder-press",name:"DB Shoulder Press",sets:3,reps:"10-12",rest:75,notes:"Seated"},
      {id:"lat-raise",name:"Lateral Raises",sets:3,reps:"12-15",rest:60,notes:"Slow, no swinging"},
      {id:"oh-tri-ext",name:"Overhead Tricep Ext",sets:3,reps:"10-12",rest:60,notes:"Single DB"},
      {id:"diamond-push",name:"Diamond Push-ups",sets:2,reps:"To failure",rest:60,notes:"Finisher"},
    ], warmup:"5 min jumping jacks · arm circles · 1 light set", cooldown:"Chest stretch · shoulder cross-body — 30s each" },
  { id:"pull-a", name:"PULL A", label:"Tuesday", focus:"Back · Biceps · Rear Delts",
    exercises:[
      {id:"bent-row",name:"DB Bent-Over Row",sets:4,reps:"8-10",rest:90,notes:"Squeeze at top"},
      {id:"sa-row",name:"Single-Arm DB Row",sets:3,reps:"10-12 ea",rest:75,notes:"Bench support"},
      {id:"rev-fly",name:"Reverse Flyes",sets:3,reps:"12-15",rest:60,notes:"Pinch blades"},
      {id:"pullover",name:"DB Pullover",sets:3,reps:"10-12",rest:75,notes:"Stretch lats"},
      {id:"bicep-curl",name:"DB Bicep Curl",sets:3,reps:"10-12",rest:60,notes:"Full ROM"},
      {id:"hammer-curl",name:"Hammer Curls",sets:2,reps:"12-15",rest:60,notes:"Forearm focus"},
    ], warmup:"5 min jog in place · band pull-aparts", cooldown:"Cat-cow · child's pose — 30s each" },
  { id:"legs-a", name:"LEGS A", label:"Wednesday", focus:"Quads · Glutes · Hams · Calves",
    exercises:[
      {id:"goblet-squat",name:"Goblet Squat",sets:4,reps:"10-12",rest:90,notes:"Below parallel"},
      {id:"rdl",name:"DB Romanian Deadlift",sets:4,reps:"10-12",rest:90,notes:"Hamstring stretch"},
      {id:"walk-lunge",name:"Walking Lunges",sets:3,reps:"10 each",rest:75,notes:"Long stride"},
      {id:"step-up",name:"DB Step-Ups",sets:3,reps:"10 each",rest:75,notes:"Drive heel"},
      {id:"calf-raise",name:"Calf Raises",sets:4,reps:"15-20",rest:45,notes:"Pause top"},
      {id:"plank",name:"Plank Hold",sets:3,reps:"30-45s",rest:45,notes:"Brace core"},
    ], warmup:"5 min high knees · BW squats · leg swings", cooldown:"Quad · hamstring · pigeon — 30s each" },
  { id:"push-b", name:"PUSH B", label:"Thursday", focus:"Chest · Shoulders · Triceps (var)",
    exercises:[
      {id:"floor-press",name:"DB Floor Press",sets:4,reps:"8-10",rest:90,notes:"Pause bottom"},
      {id:"squeeze-press",name:"Squeeze Press",sets:3,reps:"10-12",rest:75,notes:"Press DBs together"},
      {id:"arnold-press",name:"Arnold Press",sets:3,reps:"10-12",rest:75,notes:"Rotate palms"},
      {id:"front-raise",name:"Front Raises",sets:3,reps:"12-15",rest:60,notes:"Alternate"},
      {id:"tri-kick",name:"Tricep Kickbacks",sets:3,reps:"12-15",rest:60,notes:"Extend fully"},
      {id:"wide-push",name:"Wide Push-ups",sets:2,reps:"To failure",rest:60,notes:"Finisher"},
    ], warmup:"5 min jumping jacks · arm circles", cooldown:"Chest stretch · tricep overhead — 30s" },
  { id:"pull-b", name:"PULL B", label:"Friday", focus:"Back · Biceps · Rear Delts (var)",
    exercises:[
      {id:"db-deadlift",name:"DB Deadlift",sets:4,reps:"8-10",rest:90,notes:"Full hinge"},
      {id:"cs-row",name:"Chest-Supported Row",sets:3,reps:"10-12",rest:75,notes:"Face down incline"},
      {id:"face-pull",name:"Reverse Fly / Face Pull",sets:3,reps:"15-20",rest:60,notes:"Ext rotation"},
      {id:"shrug",name:"DB Shrugs",sets:3,reps:"12-15",rest:60,notes:"Hold 2s top"},
      {id:"incline-curl",name:"Incline DB Curl",sets:3,reps:"10-12",rest:60,notes:"Long head"},
      {id:"conc-curl",name:"Concentration Curls",sets:2,reps:"12-15",rest:60,notes:"Peak squeeze"},
    ], warmup:"5 min light cardio · scapular push-ups", cooldown:"Lat stretch · forward fold — 30s" },
  { id:"legs-b", name:"LEGS B", label:"Saturday", focus:"Quads · Glutes · Hams · Core",
    exercises:[
      {id:"sumo-squat",name:"Sumo Squat",sets:4,reps:"10-12",rest:90,notes:"Wide, toes out"},
      {id:"sl-rdl",name:"Single-Leg RDL",sets:3,reps:"10 each",rest:75,notes:"Balance"},
      {id:"bss",name:"Bulgarian Split Squat",sets:3,reps:"10 each",rest:90,notes:"Rear on bench"},
      {id:"hip-thrust",name:"DB Hip Thrust",sets:3,reps:"12-15",rest:75,notes:"Squeeze glutes"},
      {id:"sl-calf",name:"Single-Leg Calf Raise",sets:3,reps:"15 each",rest:45,notes:"Hold DB"},
      {id:"dead-bug",name:"Dead Bug",sets:3,reps:"10 each",rest:45,notes:"Back flat"},
    ], warmup:"5 min high knees · hip circles · lunges", cooldown:"Hip flexor · hamstring · child's pose — 30s" },
];

export const DEFAULT_MEALS = [
  {name:"Breakfast — 8 AM",items:"3 eggs + 2 whites + toast + cucumber",macros:{cal:350,p:28,c:22,f:18},note:"Non-negotiable."},
  {name:"Lunch — 12:30 PM",items:"150g chicken/paneer + 2 chapati + dal + salad",macros:{cal:520,p:45,c:50,f:12},note:"Add protein."},
  {name:"Pre-Workout — 4 PM",items:"Banana + 15 almonds + 200ml milk",macros:{cal:280,p:15,c:35,f:10},note:"45 min before."},
  {name:"Dinner — 8 PM",items:"150g chicken/fish/3 eggs + 2 chapati + sabji + curd",macros:{cal:530,p:48,c:48,f:12},note:"Protein is king."},
  {name:"Before Bed — 10 PM",items:"200ml milk + whey or 150g paneer",macros:{cal:170,p:28,c:10,f:4},note:"Slow protein overnight."},
];

export function buildMilestones(startWeight, targetWeight) {
  const diff = startWeight - targetWeight;
  if (diff <= 0) return [{ kg: targetWeight, text: "TARGET HIT" }];
  const steps = [{ pct: 0.15, text: "First real drop" }, { pct: 0.3, text: "Gaining momentum" }, { pct: 0.5, text: "Halfway" }, { pct: 0.7, text: "Home stretch" }, { pct: 0.9, text: "Almost there" }, { pct: 1, text: "TARGET HIT" }];
  return steps.map(s => ({ kg: Math.round((startWeight - diff * s.pct) * 10) / 10, text: s.text }));
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

export const fmt = d => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
