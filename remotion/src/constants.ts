// ─── GLOBAL COMPOSITION ───────────────────────────────────────────────────────
export const COMP_WIDTH = 1080;
export const COMP_HEIGHT = 1920;
export const COMP_FPS = 30;
export const COMP_DURATION = 2160; // 72 seconds

// ─── SCENE BOUNDARIES (retune here) ──────────────────────────────────────────
export const S1_START = 0;
export const S1_END = 90;

export const S2_START = 90;
export const S2_END = 360;

export const S3_START = 360;
export const S3_END = 900;

export const S4_START = 900;
export const S4_END = 1350;

export const S5_START = 1350;
export const S5_END = 1800;

export const S6_START = 1800;
export const S6_END = 2160;

// ─── AUDIO KEYFRAMES ─────────────────────────────────────────────────────────
export const MUSIC_FULL_END = 90;     // music abruptly mutes here
export const MUSIC_SWELL_START = 1800; // music fades back in here

// ─── SCENE 1 – COLD OPEN ─────────────────────────────────────────────────────
export const S1_CUT_INTERVAL = 10;   // fast-cut every N frames
export const S1_TAGLINE_START = 85;  // text snap-in frame

// ─── SCENE 2 – FAKE-OUT ──────────────────────────────────────────────────────
export const S2_VO_START = 95;
export const S2_SCRATCH_FRAME = 240;
export const S2_SNAP_TEXT_FRAME = 260;

// ─── SCENE 3 – REAL MECHANISM ────────────────────────────────────────────────
export const S3_BRAIN_IN = 370;
export const S3_PREFRONTAL_LABEL = 440;
export const S3_BASAL_LABEL = 520;
export const S3_PATHWAY_ANIM = 580;
export const S3_SUBTITLE = 650;

// ─── SCENE 4 – KILL WILLPOWER ────────────────────────────────────────────────
export const S4_TANK_IN = 910;
export const S4_TANK_DRAIN_END = 1020;
export const S4_SHATTER = 1050;
export const S4_ICON1 = 1080;
export const S4_ICON2 = 1150;
export const S4_ICON3 = 1220;
export const S4_SUBTITLE = 1260;

// ─── SCENE 5 – BIOLOGY ───────────────────────────────────────────────────────
export const S5_GHRELIN_IN = 1360;
export const S5_LEPTIN_IN = 1430;
export const S5_SUBTITLE = 1530;

// ─── SCENE 6 – IDENTITY PUNCHLINE ────────────────────────────────────────────
export const S6_LINE1 = 1820;
export const S6_LINE2 = 1980;
export const S6_FINAL = 2060;

// ─── ANIMATION DEFAULTS ──────────────────────────────────────────────────────
export const SPRING_CONFIG = { damping: 18, stiffness: 200, mass: 0.8 };
export const SPRING_SOFT = { damping: 24, stiffness: 120, mass: 1.0 };
