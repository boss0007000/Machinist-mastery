// Two-Year CNC Mastery Plan Data
// Based on the "Two-Year CNC Mastery Plan for a Chico State AMAR Student"

export interface Skill {
  id: string;
  name: string;
  description: string;
  completed: boolean;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

export interface Phase {
  id: string;
  period: string;
  dateRange: string;
  coreObjective: string;
  months: MonthEmphasis[];
  milestones: Milestone[];
  skills: Skill[];
}

export interface MonthEmphasis {
  label: string;
  focus: string;
}

export interface RubricCategory {
  id: string;
  name: string;
  poor: string;
  acceptable: string;
  trusted: string;
  score: number; // 0-10 scale
}

export const phases: Phase[] = [
  {
    id: "summer-2026",
    period: "Summer 2026",
    dateRange: "June 2026 – August 2026",
    coreObjective: "Build the base layer",
    months: [
      { label: "Month A (June)", focus: "Shop safety, PPE, notebook discipline, measuring tools" },
      { label: "Month B (July)", focus: "Vice indication, edge finding, drill/tap patterns, squaring stock" },
      { label: "Month C (August)", focus: "Fusion CAM basics, Haas control logic, dry-run habits" },
    ],
    milestones: [
      { id: "m1", title: "Read callipers, mics, and indicators without help", description: "Demonstrate independent use of precision measurement tools", completed: false },
      { id: "m2", title: "Indicate a vice to within 0.001 in over 4 in", description: "Show proper vice alignment technique", completed: false },
      { id: "m3", title: "Hand-write and explain a simple Haas-style mill program", description: "Program with tool call, offsets, spindle, coolant, feed, and safe end", completed: false },
    ],
    skills: [
      { id: "s1", name: "PPE discipline", description: "Consistent proper use of safety equipment", completed: false },
      { id: "s2", name: "Shop notebook", description: "Maintain daily shop notes and learnings", completed: false },
      { id: "s3", name: "Calliper reading", description: "Accurate reading of dial and digital callipers", completed: false },
      { id: "s4", name: "Micrometer reading", description: "Accurate use of outside micrometers", completed: false },
      { id: "s5", name: "Indicator use", description: "Dial and test indicator setup and reading", completed: false },
      { id: "s6", name: "Vice indication", description: "Indicate vice to 0.001\" over 4\"", completed: false },
      { id: "s7", name: "Edge finding", description: "Reliable edge-finding technique", completed: false },
      { id: "s8", name: "Drill/tap patterns", description: "Layout and execute hole patterns", completed: false },
      { id: "s9", name: "Squaring stock", description: "Square a block on 6 sides", completed: false },
      { id: "s10", name: "Fusion CAM basics", description: "Basic 2D/2.5D toolpaths in Fusion", completed: false },
      { id: "s11", name: "Haas control logic", description: "Understand Haas control panel and modes", completed: false },
      { id: "s12", name: "Dry-run habits", description: "Always dry-run before cutting", completed: false },
    ],
  },
  {
    id: "autumn-2026",
    period: "Autumn 2026",
    dateRange: "September 2026 – December 2026",
    coreObjective: "Turn limited machine time into high-value time",
    months: [
      { label: "Month D (Sept)", focus: "Manual mill fundamentals" },
      { label: "Month E (Oct)", focus: "Manual lathe shoulders, diameters, chamfers" },
      { label: "Month F (Nov)", focus: "First simple CNC op from prepared CAM" },
      { label: "Month G (Dec)", focus: "Inspection and rework thinking" },
    ],
    milestones: [
      { id: "m4", title: "Manual-milled block meeting drawing specs", description: "Complete a part with proper squareness and dimensions", completed: false },
      { id: "m5", title: "Simple turned part meeting specs", description: "Lathe part with shoulders, diameters, and chamfers", completed: false },
      { id: "m6", title: "Run a 2-tool CNC plate job", description: "Without losing position or skipping inspection", completed: false },
      { id: "m7", title: "Zero preventable crashes", description: "No crashes from poor preparation or rushing", completed: false },
    ],
    skills: [
      { id: "s13", name: "Manual milling", description: "Face, square, step, slot on manual mill", completed: false },
      { id: "s14", name: "Manual turning", description: "Face, turn OD, shoulder, chamfer on lathe", completed: false },
      { id: "s15", name: "CNC setup from CAM", description: "Load program, set offsets, prove out", completed: false },
      { id: "s16", name: "Inspection thinking", description: "Measure after each op, catch errors early", completed: false },
      { id: "s17", name: "Tool-length offsets", description: "Set and verify TLO correctly", completed: false },
      { id: "s18", name: "Work coordinate offsets", description: "Set G54+ accurately", completed: false },
    ],
  },
  {
    id: "spring-2027",
    period: "Spring 2027",
    dateRange: "January 2027 – May 2027",
    coreObjective: "Become independently useful on 2.5D CNC jobs",
    months: [
      { label: "Month H (Jan)", focus: "Hole patterns, pockets, contours, tabs, chamfers" },
      { label: "Month I (Feb)", focus: "Offsets, tool-length management, stock setup" },
      { label: "Month J (Mar)", focus: "Soft jaws and repeat workholding" },
      { label: "Month K (Apr-May)", focus: "First article inspection pack" },
    ],
    milestones: [
      { id: "m8", title: "Three repeatable parts with documented setup sheets", description: "Complete documentation for each part", completed: false },
      { id: "m9", title: "Hit ±0.002 to ±0.003 in on critical features", description: "Aluminium/steel student jobs in tolerance", completed: false },
      { id: "m10", title: "Deliver one complete drawing-to-part package", description: "Full workflow from drawing to inspected part", completed: false },
    ],
    skills: [
      { id: "s19", name: "2.5D pocketing", description: "Pockets, contours, and adaptive clearing", completed: false },
      { id: "s20", name: "Hole patterns", description: "Bolt circles, grids, and tap cycles", completed: false },
      { id: "s21", name: "Soft jaw making", description: "Machine and use custom soft jaws", completed: false },
      { id: "s22", name: "Setup sheets", description: "Create clear, reusable setup documentation", completed: false },
      { id: "s23", name: "First article inspection", description: "Complete inspection reports with data", completed: false },
      { id: "s24", name: "Tolerance achievement", description: "Consistently hold ±0.002-0.003\"", completed: false },
    ],
  },
  {
    id: "summer-2027",
    period: "Summer 2027",
    dateRange: "June 2027 – August 2027",
    coreObjective: "Compress learning through focused repetition",
    months: [
      { label: "Month L (June)", focus: "Intensive CAM – complex toolpaths, multi-op parts" },
      { label: "Month M (July)", focus: "Feeds, speeds, tool engagement optimization" },
      { label: "Month N (August)", focus: "Probing, templates, macros, process reflection" },
    ],
    milestones: [
      { id: "m11", title: "Reduce cycle or setup time by 20%", description: "On an existing part without hurting quality or safety", completed: false },
      { id: "m12", title: "Create one reusable CAM template", description: "Template that saves time on future similar parts", completed: false },
      { id: "m13", title: "Create one reusable setup checklist", description: "Standardized checklist for your common setups", completed: false },
    ],
    skills: [
      { id: "s25", name: "Advanced CAM toolpaths", description: "Rest machining, steep/shallow, multi-axis basics", completed: false },
      { id: "s26", name: "Feeds & speeds optimization", description: "Calculate and tune for material/tool combos", completed: false },
      { id: "s27", name: "Probing cycles", description: "Use probing for setup and in-process checks", completed: false },
      { id: "s28", name: "Macro programming", description: "Basic Haas macros for repeated operations", completed: false },
      { id: "s29", name: "Process templates", description: "Reusable CAM and setup templates", completed: false },
    ],
  },
  {
    id: "autumn-2027",
    period: "Autumn 2027",
    dateRange: "September 2027 – December 2027",
    coreObjective: "Move from operator to process thinker",
    months: [
      { label: "Month O (Sept)", focus: "Advanced workholding" },
      { label: "Month P (Oct)", focus: "Turning and boring consistency" },
      { label: "Month Q (Nov)", focus: "Fixture design and locating" },
      { label: "Month R (Dec)", focus: "Controls basics, PLC logic, sensors, actuators" },
    ],
    milestones: [
      { id: "m14", title: "Build and use a custom fixture or soft-jaw solution", description: "Improve repeatability on a real part", completed: false },
      { id: "m15", title: "Explain 3-2-1 locating principle", description: "Demonstrate understanding of fixture design theory", completed: false },
      { id: "m16", title: "Basic PLC program", description: "Simple ladder logic controlling real I/O", completed: false },
    ],
    skills: [
      { id: "s30", name: "Advanced workholding", description: "Custom fixtures, 3-2-1 locating, clamping strategy", completed: false },
      { id: "s31", name: "CNC turning consistency", description: "Repeatable turning and boring operations", completed: false },
      { id: "s32", name: "Fixture design", description: "Design and build functional fixtures", completed: false },
      { id: "s33", name: "PLC basics", description: "Ladder logic, sensors, actuators", completed: false },
      { id: "s34", name: "Cycle-time reduction", description: "Analyse and reduce cycle times systematically", completed: false },
    ],
  },
  {
    id: "spring-2028",
    period: "Spring 2028",
    dateRange: "January 2028 – May 2028",
    coreObjective: "Integrate everything into portfolio-grade projects",
    months: [
      { label: "Month S (Jan-Feb)", focus: "Portfolio-grade integrated projects" },
      { label: "Month T (Mar)", focus: "Capstone-ready documentation" },
      { label: "Month U (Apr-May)", focus: "Mentoring, repeatability, zero-crash run" },
    ],
    milestones: [
      { id: "m17", title: "Complete portfolio with multiple documented parts", description: "Photos, drawings, CAM, setup sheets, inspection reports", completed: false },
      { id: "m18", title: "Capstone-ready documentation package", description: "Professional-quality project documentation", completed: false },
      { id: "m19", title: "Mentor another student", description: "Teach setup, safety, or inspection to a newer student", completed: false },
      { id: "m20", title: "Extended zero-crash run", description: "Multiple consecutive weeks with zero preventable incidents", completed: false },
    ],
    skills: [
      { id: "s35", name: "Portfolio documentation", description: "Professional photos, notes, and process records", completed: false },
      { id: "s36", name: "Capstone writing", description: "Technical writing for project documentation", completed: false },
      { id: "s37", name: "Mentoring", description: "Teach and guide newer students safely", completed: false },
      { id: "s38", name: "Repeatability", description: "Consistent performance over extended periods", completed: false },
      { id: "s39", name: "Full process ownership", description: "Drawing to inspected part independently", completed: false },
    ],
  },
];

export const rubricCategories: RubricCategory[] = [
  { id: "r1", name: "Safety", poor: "Needs reminders, reaches, rushes, messy PPE habits", acceptable: "Follows rules when watched", trusted: "Proactive, calm, no unsafe shortcuts", score: 0 },
  { id: "r2", name: "Preparation", poor: "Arrives without model, print, tools or plan", acceptable: "Has basic materials ready", trusted: "CAM, setup sheet and inspection method ready beforehand", score: 0 },
  { id: "r3", name: "Machine Care", poor: "Leaves chips, poor cleanup, rough handling", acceptable: "Cleans adequately", trusted: "Cleans thoroughly, protects machine, reports issues early", score: 0 },
  { id: "r4", name: "Setup Discipline", poor: "Guesses offsets and datums", acceptable: "Follows a checklist", trusted: "Can explain every offset, datum and prove-out step", score: 0 },
  { id: "r5", name: "Accuracy & Inspection", poor: "Measures casually", acceptable: "Checks features after machining", trusted: "Measures strategically, records results, analyses error sources", score: 0 },
  { id: "r6", name: "Communication", poor: "Silent until something goes wrong", acceptable: "Answers when asked", trusted: "Gives concise status, asks smart questions early", score: 0 },
  { id: "r7", name: "Reliability", poor: "Inconsistent", acceptable: "Usually dependable", trusted: "Repeats safe behaviour week after week", score: 0 },
];

export const weeklyShopHours = {
  minimum: 4,
  recommended: 8,
  intensive: 12,
};

export const resources = [
  { priority: "Daily", name: "Haas Learning Resources & Mill Operator's Manual", use: "Real control logic, offsets, programs, canned cycles, macros, part setup" },
  { priority: "Daily", name: "Fusion Self-Paced Learning & Forums", use: "Home CAM practice, simulation, toolpath learning, troubleshooting" },
  { priority: "Daily", name: "SolidWorks Training & MySolidWorks", use: "Modelling, drawings, assemblies, design intent" },
  { priority: "Weekly", name: "Sandvik Formulas & Calculators", use: "Cutting data sanity checks and process engineering" },
  { priority: "Weekly", name: "Carr Lane Locating/Clamping Guide", use: "Fixture and workholding thinking" },
  { priority: "Weekly", name: "NIMS Prep Guides & Role Documents", use: "Competency checklist and self-assessment" },
  { priority: "Weekly", name: "NIST Metrology Resources & ASME Y14.5", use: "Measurement mindset, records, tolerancing language" },
  { priority: "As needed", name: "Siemens SCE, Rockwell Learning+, AutomationDirect", use: "PLCs, ladder logic, sensors, commissioning" },
  { priority: "Reference", name: "Machinery's Handbook & CNC Programming Handbook", use: "Shop math, reference data, programming reference" },
];
