import type { CapShape, HousingShape, Pt } from "./clicker-layout";
import type { CharmPlacement } from "./geometry";
import { SAMPLE_SPOTIFY_BARS } from "./spotify-code";

export type Pattern = "vertical" | "square" | "smooth";
export type Relief = "embossed" | "debossed";
export type TextFlow = "vertical" | "horizontal";
export type LinkStyle = "tile" | "block";
export type LoopStyle = "tab" | "ring" | "heart" | "star" | "corner" | "object" | "none" | "tube";
export type LoopSide = "left" | "right";
export type ModelHoleShape = "straight" | "torus";
export type Pt3 = { x: number; y: number; z: number };
export type HousingFace = "cut" | "bottom";
export type CapFace = "cut" | "top";

export type SurfacePattern =
  | "plain"
  | "ribs"
  | "stripes"
  | "waves"
  | "diamond"
  | "dots"
  | "chevron"
  | "herringbone"
  | "hex"
  | "basket"
  | "helix"
  | "flutes"
  | "scales"
  | "circles"
  | "brick"
  | "crosshatch"
  | "scallop"
  | "triangle";
export type CaseHoleStyle = "ring" | "slot" | "oval" | "teardrop" | "heart" | "double" | "d-ring";
export type NumberStyle = "classic" | "no-foot" | "italic" | "pointed";
export type SurfaceOn = "both" | "housing" | "caps";
// Bottle case: full cut/bore settings, or decorate a ready-made shell (text/pattern/color only).
export type CaseEditMode = "full" | "decorate";
// Built-in bottle-case samples: your template STLs, or the simple rounded block.
export type CaseSample = "template" | "block";

export type PartCaps = "whole" | "parts";

export const CASE_EDIT_MODES: { value: CaseEditMode; label: string; hint: string }[] = [
  {
    value: "full",
    label: "Customize everything",
    hint: "Set housing, cap, bore, lip, walls, loop, and push hole yourself.",
  },
  {
    value: "decorate",
    label: "Text, pattern & color only",
    hint: "Keep the model's cut and fittings fixed. Change name, texture, and colors.",
  },
];

export const SURFACE_PATTERNS: { value: SurfacePattern; label: string }[] = [
  { value: "plain", label: "Plain" },
  { value: "ribs", label: "Vertical ribs" },
  { value: "stripes", label: "Horizontal stripes" },
  { value: "waves", label: "Waves" },
  { value: "chevron", label: "Chevron" },
  { value: "herringbone", label: "Herringbone" },
  { value: "diamond", label: "Diamond knurl" },
  { value: "hex", label: "Hex cells" },
  { value: "basket", label: "Basket weave" },
  { value: "dots", label: "Dots" },
  { value: "helix", label: "Helix" },
  { value: "flutes", label: "Wide flutes" },
  { value: "scales", label: "Scales" },
  { value: "circles", label: "Circles" },
  { value: "brick", label: "Brick" },
  { value: "crosshatch", label: "Crosshatch" },
  { value: "scallop", label: "Scallops" },
  { value: "triangle", label: "Triangles" },
];

export const CASE_HOLE_STYLES: { value: CaseHoleStyle; label: string }[] = [
  { value: "ring", label: "Round ring" },
  { value: "slot", label: "Slide slot" },
  { value: "oval", label: "Oval loop" },
  { value: "teardrop", label: "Teardrop" },
  { value: "heart", label: "Heart" },
  { value: "double", label: "Double hole" },
  { value: "d-ring", label: "D-ring" },
];

export const NUMBER_STYLES: { value: NumberStyle; label: string }[] = [
  { value: "classic", label: "Classic (flag + foot)" },
  { value: "no-foot", label: "Modern (no foot)" },
  { value: "italic", label: "Italic" },
  { value: "pointed", label: "Pointed flag" },
];

export const CASE_SAMPLES: { value: CaseSample; label: string; hint: string }[] = [
  {
    value: "template",
    label: "Bottle case template",
    hint: "Ready-made housing + cap with chain ring. Best for text, pattern, and color.",
  },
  {
    value: "block",
    label: "Rounded block",
    hint: "Simple demo shell for trying full cut, bore, and lip settings.",
  },
];

export const LOOP_STYLES: { value: LoopStyle; label: string }[] = [
  { value: "tab", label: "Rounded tab" },
  { value: "ring", label: "Round ring" },
  { value: "heart", label: "Heart" },
  { value: "star", label: "Star" },
  { value: "corner", label: "Corner loop" },
  { value: "object", label: "Through the object" },
  { value: "tube", label: "Smooth curve" },
  { value: "none", label: "No hole" },
];

export const TAG_GROUPS = [
  {
    id: "basic",
    label: "Basic",
    shapes: [
      { value: "circle", label: "Circle" },
      { value: "flower", label: "Flower" },
      { value: "heart", label: "Heart" },
      { value: "star", label: "Star" },
      { value: "square", label: "Square" },
    ],
  },
  {
    id: "food",
    label: "Food",
    shapes: [
      { value: "coffee", label: "Cup of coffee" },
      { value: "bread", label: "Bread" },
      { value: "slice", label: "Slice of bread" },
      { value: "butter", label: "Butter" },
      { value: "croissant", label: "Croissant" },
      { value: "apple", label: "Apple" },
    ],
  },
  {
    id: "animals",
    label: "Animals",
    shapes: [
      { value: "cat", label: "Cat" },
      { value: "dog", label: "Dog" },
      { value: "rabbit", label: "Rabbit" },
      { value: "elephant", label: "Elephant" },
      { value: "bear", label: "Bear" },
    ],
  },
  {
    id: "cute",
    label: "Cute",
    shapes: [
      { value: "character", label: "Cute character" },
      { value: "cloud", label: "Cloud" },
    ],
  },
] as const;

export type TagShape = (typeof TAG_GROUPS)[number]["shapes"][number]["value"];

export type ProductSettings = {
  text: string;
  fontId: string;
  textColor: string;
  baseColor: string;
  letterHeight: number;
  outline: number;
  textThickness: number;
  baseThickness: number;
  cableDiameter: number;
  magnetDiameter: number;
  photoWidth: number;
  photoHeight: number;
  innerDiameter: number;
  innerHeight: number;
  maxLength: number;
  holeDiameter: number;
  // Katinko case keychain loop shape.
  caseHole: CaseHoleStyle;
  spotifyBars: string;
  backText: string;
  relief: Relief;
  debossDepth: number;
  textFlow: TextFlow;
  linkHeight: number;
  linkSize: number;
  letterGap: number;
  linkStyle: LinkStyle;
  loopStyle: LoopStyle;
  loopSide: LoopSide;
  // Dragged around the outline: which way the keyring loop points (degrees, 0 = right),
  // in place of the side.
  loopAngle: number | null;
  surface: SurfacePattern;
  surfaceOn: SurfaceOn;
  housingShape: HousingShape;
  housingLogo: string;
  capShape: CapShape;
  housingSize: number;
  keyLayout: Pt[];
  // Groups of imported image parts; each group is one clicker key.
  housingParts: number[][];
  // "whole": a cap is its part with everything drawn inside it; "parts": just the part.
  partCaps: PartCaps;
  // An uploaded 3D model (empty for the sample) and its keyring hole, in model units
  // across and up; null places the hole automatically.
  modelId: string;
  // Optional second upload for the bottle-case cap. Empty reuses the housing model for both.
  caseCapModelId: string;
  modelHole: Pt | null;
  // A straight bore through the object, or a curved tunnel that dips under its surface.
  modelHoleShape: ModelHoleShape;
  // The curved tunnel's direction in degrees: tipped from upright (0) to flat (90) and
  // beyond, and turned around the vertical.
  modelHoleTilt: number;
  modelHoleTurn: number;
  // Where the model splits into cap and housing, as a share of its height (0 = auto),
  // and the switch's spot in model units (null = auto).
  modelCut: number;
  modelSwitch: Pt | null;
  // The cut's direction in degrees: tipped from flat (0) through upright (90) to upside
  // down (180), and turned around the vertical.
  modelCutTilt: number;
  modelCutTurn: number;
  // A point (model units) on each piece over the cut that goes with the cap; the others
  // stay on the housing. null takes the biggest piece.
  modelCutParts: Pt3[] | null;
  // Which side of each clicker part lies on the print bed.
  housingFace: HousingFace;
  capFace: CapFace;
  // A model cut into a hollow case (mm): the housing's height from the bottom to the cut and
  // the cap's from the cut to the top (together the closed height), a round bore in each part
  // (the housing's from the top of its lip, the cap's from the cut), and the lip on the
  // housing that slides into the cap: its height (0 leaves both faces flat and flush), the
  // wall left outside it, and the fit gap.
  caseHousingHeight: number;
  caseCapHeight: number;
  housingBore: number;
  housingDepth: number;
  capBore: number;
  capDepth: number;
  lipHeight: number;
  lipWall: number;
  fitGap: number;
  caseWall: number;
  // Whether the cap has a keyring loop on top and its hole (mm).
  caseLoop: boolean;
  caseLoopHole: number;
  // A centered opening through the housing floor for pushing the bottle out.
  casePushHole: boolean;
  casePushHoleDiameter: number;
  // How far the side text moves up and across from its spot (mm), and whether the preview
  // shows the case closed instead of laid out for printing.
  caseTextShift: number;
  caseTextAcross: number;
  caseAssembled: boolean;
  // How much of the bottle case is editable after import.
  caseEditMode: CaseEditMode;
  // Built-in sample: ready-made bottle template, or the simple rounded block.
  caseSample: CaseSample;
  // Model orientation in degrees (0–360) around X, Y, and Z. Snap locks to 90° steps.
  caseRotX: number;
  caseRotY: number;
  caseRotZ: number;
  caseRotSnap: boolean;
  charms: CharmPlacement[];
  charmBase: number;
  tagSize: number;
  tagShape: TagShape;
  pattern: Pattern;
  // Number keychain base (mm): numeral height, stem width, flag reach, foot width, corner
  // rounding, and the raised border around the top face (0 width turns it off).
  numberStyle: NumberStyle;
  // Empty draws the 1 from the shape sliders; a font id traces `numberText` in that font.
  numberFont: string;
  numberText: string;
  borderColor: string;
  numberHeight: number;
  numberStem: number;
  numberFlag: number;
  numberFoot: number;
  numberRound: number;
  borderWidth: number;
  borderHeight: number;
};

export type NumberKey = {
  [Key in keyof ProductSettings]: ProductSettings[Key] extends number ? Key : never;
}[keyof ProductSettings];

// Bottle-case geometry controls hidden when decorating a ready-made model.
export const CASE_GEOMETRY_KEYS = new Set<NumberKey>([
  "caseHousingHeight",
  "caseCapHeight",
  "housingBore",
  "housingDepth",
  "capBore",
  "capDepth",
  "lipHeight",
  "lipWall",
  "fitGap",
  "caseWall",
  "caseLoopHole",
  "casePushHoleDiameter",
]);

export type Field =
  | { type: "text"; label: string; maxChars?: number; optional?: boolean }
  | { type: "font"; label?: string }
  | { type: "number-font"; label: string }
  | { type: "number"; key: NumberKey; label: string; min: number; max: number; step: number }
  | { type: "select"; label: string; options: { value: Pattern; label: string }[] }
  | { type: "shapes"; label: string }
  | { type: "spotify"; label: string }
  | { type: "back-text"; label: string; maxChars?: number }
  | { type: "relief"; label: string }
  | { type: "text-flow"; label: string }
  | { type: "link-style"; label: string }
  | { type: "loop-style"; label: string }
  | { type: "number-style"; label: string }
  | { type: "surface"; label: string }
  | { type: "housing"; label: string }
  | { type: "model"; label: string }
  | { type: "case-model"; label: string }
  | { type: "charm" }
  | { type: "colors"; text: string; base: string; border?: string };

export type Product = {
  slug: string;
  title: string;
  summary: string;
  button: string;
  settings: ProductSettings;
  fields: Field[];
};

const shared = {
  fontId: "luckiest-guy",
  outline: 2.4,
  cableDiameter: 6,
  magnetDiameter: 8,
  photoWidth: 100,
  photoHeight: 140,
  innerDiameter: 100,
  innerHeight: 90,
  maxLength: 120,
  holeDiameter: 5,
  caseHole: "ring" as CaseHoleStyle,
  spotifyBars: "",
  backText: "",
  relief: "embossed" as Relief,
  debossDepth: 0.8,
  textFlow: "vertical" as TextFlow,
  linkHeight: 18,
  linkSize: 6,
  letterGap: 0,
  linkStyle: "tile" as LinkStyle,
  loopStyle: "tube" as LoopStyle,
  loopSide: "left" as LoopSide,
  loopAngle: null as number | null,
  surface: "plain" as SurfacePattern,
  surfaceOn: "both" as SurfaceOn,
  housingShape: "rect" as HousingShape,
  housingLogo: "",
  capShape: "match" as CapShape,
  housingSize: 0,
  keyLayout: [] as Pt[],
  housingParts: [] as number[][],
  partCaps: "whole" as PartCaps,
  modelId: "",
  caseCapModelId: "",
  modelHole: null as Pt | null,
  modelHoleShape: "torus" as ModelHoleShape,
  modelHoleTilt: 0,
  modelHoleTurn: 0,
  modelCut: 0,
  modelSwitch: null as Pt | null,
  modelCutTilt: 0,
  modelCutTurn: 0,
  modelCutParts: null as Pt3[] | null,
  housingFace: "cut" as HousingFace,
  capFace: "cut" as CapFace,
  caseHousingHeight: 62,
  caseCapHeight: 22,
  housingBore: 16.5,
  housingDepth: 64,
  capBore: 12,
  capDepth: 18,
  lipHeight: 5,
  lipWall: 1.2,
  fitGap: 0.2,
  caseWall: 4,
  caseLoop: true,
  caseLoopHole: 5,
  casePushHole: true,
  casePushHoleDiameter: 8,
  caseTextShift: 0,
  caseTextAcross: 0,
  caseAssembled: false,
  caseEditMode: "full" as CaseEditMode,
  caseSample: "template" as CaseSample,
  caseRotX: 0,
  caseRotY: 0,
  caseRotZ: 0,
  caseRotSnap: true,
  charms: [] as CharmPlacement[],
  charmBase: 1.2,
  tagSize: 48,
  tagShape: "circle" as TagShape,
  pattern: "vertical" as Pattern,
  numberStyle: "classic" as NumberStyle,
  numberFont: "",
  numberText: "1",
  borderColor: "#ffffff",
  numberHeight: 70,
  numberStem: 22,
  numberFlag: 15,
  numberFoot: 40,
  numberRound: 1.5,
  borderWidth: 1.6,
  borderHeight: 1.2,
};

export const PRODUCTS: Product[] = [
  {
    slug: "name-keychain",
    title: "Name Keychain",
    summary: "Raised letters on a colored outline, with a keyring hole.",
    button: "#ff8f7d",
    settings: {
      ...shared,
      text: "PAUL",
      textColor: "#f4f4f5",
      baseColor: "#8b78f2",
      letterHeight: 18,
      textThickness: 1.6,
      baseThickness: 2.4,
    },
    fields: [],
  },
  {
    slug: "initial-keychain",
    title: "Initial Keychain",
    summary: "One letter on a tag. Pick a basic, food, animal, or cute shape.",
    button: "#ff8f7d",
    settings: {
      ...shared,
      text: "P",
      fontId: "lilita-one",
      textColor: "#fffaf3",
      baseColor: "#f6d56a",
      letterHeight: 22,
      textThickness: 1.4,
      baseThickness: 3.2,
      tagSize: 48,
      tagShape: "flower",
      holeDiameter: 4,
    },
    fields: [
      { type: "text", label: "Letter", maxChars: 2 },
      { type: "font" },
      { type: "shapes", label: "Shape" },
      { type: "number", key: "tagSize", label: "Tag size", min: 32, max: 80, step: 1 },
      { type: "number", key: "letterHeight", label: "Letter height", min: 8, max: 40, step: 0.5 },
      { type: "number", key: "baseThickness", label: "Tag thickness", min: 2, max: 6, step: 0.1 },
      { type: "number", key: "textThickness", label: "Letter thickness", min: 0.8, max: 3, step: 0.1 },
      { type: "number", key: "holeDiameter", label: "Hole diameter", min: 3, max: 8, step: 0.5 },
      { type: "colors", text: "Letter", base: "Tag" },
    ],
  },
  {
    slug: "number-keychain",
    title: "Number Keychain",
    summary: "A chunky number one with a raised border, a vertical name, and a ball-chain loop on top.",
    button: "#f2b632",
    settings: {
      ...shared,
      text: "Juan",
      fontId: "lilita-one",
      textColor: "#ffffff",
      baseColor: "#f2b632",
      letterHeight: 12,
      textThickness: 1.4,
      baseThickness: 3,
      holeDiameter: 4,
      borderColor: "#ffffff",
    },
    fields: [
      { type: "text", label: "Name", maxChars: 14, optional: true },
      { type: "font", label: "Name font" },
      { type: "number-font", label: "Number font" },
      { type: "number-style", label: "Number style" },
      { type: "number", key: "numberHeight", label: "Number height", min: 40, max: 120, step: 1 },
      { type: "number", key: "numberStem", label: "Stem width", min: 12, max: 40, step: 0.5 },
      { type: "number", key: "numberFlag", label: "Flag length", min: 0, max: 35, step: 0.5 },
      { type: "number", key: "numberFoot", label: "Foot width", min: 12, max: 80, step: 0.5 },
      { type: "number", key: "numberRound", label: "Corner rounding", min: 0, max: 5, step: 0.1 },
      { type: "number", key: "baseThickness", label: "Base thickness", min: 2, max: 6, step: 0.1 },
      { type: "number", key: "borderWidth", label: "Border width (0 = off)", min: 0, max: 4, step: 0.1 },
      { type: "number", key: "borderHeight", label: "Border height", min: 0.4, max: 3, step: 0.1 },
      { type: "number", key: "letterHeight", label: "Name height", min: 6, max: 24, step: 0.5 },
      { type: "number", key: "textThickness", label: "Name thickness", min: 0.6, max: 3, step: 0.1 },
      { type: "number", key: "holeDiameter", label: "Chain hole", min: 3, max: 8, step: 0.5 },
      { type: "colors", text: "Name", base: "Number", border: "Border" },
    ],
  },
  {
    slug: "spotify-code",
    title: "Spotify Code",
    summary: "A Spotify code keychain with custom text on the back and a keyring hole.",
    button: "#1db954",
    settings: {
      ...shared,
      text: "",
      textColor: "#1db954",
      baseColor: "#161616",
      textThickness: 1.2,
      baseThickness: 3,
      holeDiameter: 5,
      maxLength: 90,
      photoWidth: 22,
      spotifyBars: SAMPLE_SPOTIFY_BARS,
      backText: "LOVE",
      relief: "embossed",
      debossDepth: 0.8,
      textFlow: "vertical",
      letterHeight: 14,
    },
    fields: [
      { type: "spotify", label: "Spotify link" },
      { type: "back-text", label: "Back text", maxChars: 18 },
      { type: "font" },
      { type: "text-flow", label: "Text direction" },
      { type: "number", key: "letterHeight", label: "Text size", min: 4, max: 24, step: 0.5 },
      { type: "relief", label: "Style" },
      { type: "number", key: "maxLength", label: "Length", min: 70, max: 160, step: 1 },
      { type: "number", key: "photoWidth", label: "Width", min: 18, max: 34, step: 0.5 },
      { type: "number", key: "baseThickness", label: "Thickness", min: 2, max: 6, step: 0.1 },
      { type: "number", key: "textThickness", label: "Emboss depth", min: 0.6, max: 2.2, step: 0.1 },
      { type: "number", key: "debossDepth", label: "Deboss depth", min: 0.3, max: 2.2, step: 0.1 },
      { type: "number", key: "holeDiameter", label: "Hole diameter", min: 3, max: 8, step: 0.5 },
      { type: "colors", text: "Code & text", base: "Tag" },
    ],
  },
  {
    slug: "cable-tag",
    title: "Cable Tag",
    summary: "A name that clips around a cable. The channel is the cable diameter.",
    button: "#ff5a36",
    settings: {
      ...shared,
      text: "JOHN",
      fontId: "lilita-one",
      textColor: "#d7ecff",
      baseColor: "#f7f7f5",
      letterHeight: 12,
      textThickness: 2.2,
      baseThickness: 1.8,
      cableDiameter: 6,
    },
    fields: [
      { type: "text", label: "Name" },
      { type: "font" },
      { type: "number", key: "letterHeight", label: "Letter height", min: 8, max: 24, step: 0.5 },
      { type: "number", key: "cableDiameter", label: "Cable diameter", min: 3, max: 12, step: 0.5 },
      { type: "number", key: "textThickness", label: "Letter thickness", min: 1, max: 4, step: 0.1 },
      { type: "colors", text: "Letters", base: "Clip" },
    ],
  },
  {
    slug: "articulated-name",
    title: "Articulated Name",
    summary: "Letter links joined side to side, with a keyring hole, so the name can flex.",
    button: "#ff8f7d",
    settings: {
      ...shared,
      text: "ISABELLA",
      fontId: "lilita-one",
      textColor: "#e11d48",
      baseColor: "#d6d3d1",
      letterHeight: 14,
      textThickness: 1.2,
      baseThickness: 5,
      linkHeight: 18,
      linkStyle: "block",
      holeDiameter: 5,
    },
    fields: [
      { type: "text", label: "Name" },
      { type: "font" },
      { type: "link-style", label: "Style" },
      { type: "number", key: "letterHeight", label: "Letter height", min: 8, max: 32, step: 0.5 },
      { type: "number", key: "linkHeight", label: "Link height", min: 12, max: 40, step: 0.5 },
      { type: "number", key: "linkSize", label: "Link size", min: 5, max: 14, step: 0.5 },
      { type: "number", key: "letterGap", label: "Letter distance", min: 0, max: 24, step: 0.5 },
      { type: "number", key: "baseThickness", label: "Body thickness", min: 4.8, max: 8, step: 0.1 },
      { type: "number", key: "textThickness", label: "Letter thickness", min: 0.8, max: 3, step: 0.1 },
      { type: "number", key: "holeDiameter", label: "Hole diameter", min: 3, max: 8, step: 0.1 },
      { type: "colors", text: "Tops", base: "Body" },
    ],
  },
  {
    slug: "flexi-keychain",
    title: "Flexi Keychain",
    summary: "One rounded bead per letter on a print-in-place flexible chain, with a keyring loop. Add emojis at the end.",
    button: "#ff8f7d",
    settings: {
      ...shared,
      text: "SANTIAGO",
      fontId: "lilita-one",
      textColor: "#f8fafc",
      baseColor: "#f05a28",
      letterHeight: 12,
      linkSize: 18,
      baseThickness: 6,
      textThickness: 1.4,
      holeDiameter: 5,
    },
    fields: [
      { type: "text", label: "Letters", maxChars: 16 },
      { type: "font" },
      { type: "charm" },
      { type: "number", key: "linkSize", label: "Bead size", min: 14, max: 26, step: 0.5 },
      { type: "number", key: "baseThickness", label: "Bead thickness", min: 5, max: 8, step: 0.1 },
      { type: "number", key: "textThickness", label: "Letter thickness", min: 0.8, max: 2.4, step: 0.1 },
      { type: "number", key: "holeDiameter", label: "Ring hole", min: 3, max: 6, step: 0.5 },
      { type: "colors", text: "Letters", base: "Beads" },
    ],
  },
  {
    slug: "clicker-keychain",
    title: "Clicker Fidget",
    summary: "A mechanical-switch fidget clicker with one key per letter, custom letter keycaps, and a keyring loop.",
    button: "#ff8f7d",
    settings: {
      ...shared,
      text: "HI",
      fontId: "lilita-one",
      textColor: "#ffffff",
      baseColor: "#f05a28",
      letterHeight: 10,
      textThickness: 1,
      baseThickness: 19.1,
      holeDiameter: 5,
    },
    fields: [
      { type: "text", label: "Letters", maxChars: 8 },
      { type: "font" },
      { type: "charm" },
      { type: "number", key: "letterHeight", label: "Letter size", min: 6, max: 13, step: 0.5 },
      { type: "number", key: "textThickness", label: "Letter thickness", min: 0.6, max: 1.6, step: 0.1 },
      { type: "housing", label: "Housing shape" },
      { type: "surface", label: "Pattern" },
      { type: "loop-style", label: "Keyring hole" },
      { type: "number", key: "holeDiameter", label: "Ring hole", min: 3, max: 6, step: 0.5 },
      { type: "colors", text: "Letters", base: "Housing & caps" },
    ],
  },
  {
    slug: "model-clicker",
    title: "3D Clicker",
    summary: "Upload a 3D model and it's cut into a clicker: the top clicks down on a mechanical switch hidden in the bottom, with a keyring hole.",
    button: "#ff8f7d",
    settings: {
      ...shared,
      text: "",
      textColor: "#facc15",
      baseColor: "#f05a28",
      letterHeight: 10,
      textThickness: 1,
      baseThickness: 19.1,
      housingSize: 55,
      holeDiameter: 5,
    },
    fields: [
      { type: "model", label: "3D model" },
      { type: "loop-style", label: "Keyring hole" },
      { type: "number", key: "holeDiameter", label: "Ring hole", min: 3, max: 6, step: 0.5 },
      { type: "colors", text: "Object", base: "Borders" },
    ],
  },
  {
    slug: "katinko-case",
    title: "Katinko Case",
    summary:
      "A round flip-top case for a Katinko tin. Two-line name on the lid like MESHE KETZ, hinge head with a chain hole, and a snap latch.",
    button: "#d4a574",
    settings: {
      ...shared,
      text: "MESHE KETZ",
      fontId: "luckiest-guy",
      textColor: "#f3e0b5",
      baseColor: "#c4a484",
      letterHeight: 16,
      textThickness: 2.1,
      baseThickness: 2.4,
      innerDiameter: 52,
      innerHeight: 15,
      holeDiameter: 5,
      caseHole: "ring",
      caseWall: 2.4,
      fitGap: 0.3,
      caseAssembled: true,
      surface: "plain",
    },
    fields: [
      { type: "text", label: "Name", maxChars: 18 },
      { type: "font" },
      { type: "number", key: "letterHeight", label: "Letter height", min: 6, max: 22, step: 0.5 },
      { type: "number", key: "textThickness", label: "Text thickness", min: 0.8, max: 3, step: 0.1 },
      { type: "number", key: "innerDiameter", label: "Tin diameter", min: 40, max: 70, step: 0.5 },
      { type: "number", key: "innerHeight", label: "Tin height", min: 10, max: 28, step: 0.5 },
      { type: "number", key: "caseWall", label: "Wall thickness", min: 1.8, max: 4, step: 0.1 },
      { type: "surface", label: "Case texture" },
      { type: "number", key: "holeDiameter", label: "Keyring hole", min: 3, max: 8, step: 0.5 },
      { type: "number", key: "fitGap", label: "Fit gap", min: 0.2, max: 0.6, step: 0.05 },
      { type: "colors", text: "Name", base: "Case" },
    ],
  },
  {
    slug: "bottle-case",
    title: "Bottle Case",
    summary:
      "Start from the bottle-case template or upload your own housing and cap. Customize the full cut and fittings, or decorate with text, pattern, and color only.",
    button: "#ff5a36",
    settings: {
      ...shared,
      text: "Angel",
      fontId: "pacifico",
      textColor: "#ffffff",
      baseColor: "#ec4899",
      letterHeight: 12,
      textThickness: 1.9,
      baseThickness: 2,
      surface: "stripes" as SurfacePattern,
      caseEditMode: "decorate" as CaseEditMode,
      caseSample: "template" as CaseSample,
    },
    fields: [
      { type: "case-model", label: "3D model" },
      { type: "number", key: "caseHousingHeight", label: "Housing height", min: 5, max: 240, step: 0.5 },
      { type: "number", key: "caseCapHeight", label: "Cap height", min: 5, max: 240, step: 0.5 },
      { type: "number", key: "housingBore", label: "Housing inside diameter", min: 4, max: 120, step: 0.1 },
      { type: "number", key: "housingDepth", label: "Housing inside depth", min: 2, max: 245, step: 0.5 },
      { type: "number", key: "capBore", label: "Cap inside diameter", min: 4, max: 120, step: 0.1 },
      { type: "number", key: "capDepth", label: "Cap inside depth", min: 2, max: 245, step: 0.5 },
      { type: "number", key: "lipHeight", label: "Lip height", min: 0, max: 15, step: 0.5 },
      { type: "number", key: "lipWall", label: "Wall outside the lip", min: 0.8, max: 5, step: 0.1 },
      { type: "number", key: "fitGap", label: "Lip fit gap", min: 0.05, max: 0.8, step: 0.05 },
      { type: "number", key: "caseWall", label: "Wall thickness (side)", min: 2.5, max: 8, step: 0.1 },
      { type: "surface", label: "Case texture" },
      { type: "number", key: "caseLoopHole", label: "Keyring hole", min: 2, max: 10, step: 0.5 },
      { type: "number", key: "casePushHoleDiameter", label: "Bottom push hole", min: 2, max: 20, step: 0.5 },
      { type: "text", label: "Text", maxChars: 18, optional: true },
      { type: "font" },
      { type: "number", key: "letterHeight", label: "Letter height", min: 4, max: 40, step: 0.5 },
      { type: "number", key: "textThickness", label: "Text thickness", min: 0.4, max: 3, step: 0.1 },
      { type: "number", key: "caseTextShift", label: "Text up / down", min: -120, max: 120, step: 0.5 },
      { type: "number", key: "caseTextAcross", label: "Text left / right", min: -60, max: 60, step: 0.5 },
      { type: "colors", text: "Text", base: "Case" },
    ],
  },
  {
    slug: "pen-holder",
    title: "Pen Holder",
    summary: "Standing letters with a socket on each character for a pen or pencil.",
    button: "#ff5a36",
    settings: {
      ...shared,
      text: "JUNE",
      fontId: "bangers",
      textColor: "#f97316",
      baseColor: "#1c1917",
      letterHeight: 36,
      textThickness: 16,
      baseThickness: 4,
      maxLength: 140,
    },
    fields: [
      { type: "text", label: "Name" },
      { type: "font" },
      { type: "number", key: "letterHeight", label: "Letter height", min: 24, max: 60, step: 1 },
      { type: "number", key: "maxLength", label: "Maximum length", min: 60, max: 220, step: 1 },
      { type: "number", key: "textThickness", label: "Letter depth", min: 10, max: 28, step: 1 },
      { type: "colors", text: "Letters", base: "Sockets" },
    ],
  },
  {
    slug: "picture-frame",
    title: "Picture Frame",
    summary: "A standing frame with a photo opening and a name down one side.",
    button: "#ff5a36",
    settings: {
      ...shared,
      text: "PARIS",
      fontId: "lilita-one",
      textColor: "#e7e5e4",
      baseColor: "#d6d3d1",
      letterHeight: 16,
      textThickness: 3,
      baseThickness: 8,
      photoWidth: 90,
      photoHeight: 130,
    },
    fields: [
      { type: "text", label: "Side text" },
      { type: "font" },
      { type: "number", key: "photoWidth", label: "Photo width", min: 50, max: 200, step: 1 },
      { type: "number", key: "photoHeight", label: "Photo height", min: 50, max: 260, step: 1 },
      { type: "number", key: "letterHeight", label: "Letter height", min: 8, max: 28, step: 0.5 },
      { type: "colors", text: "Text", base: "Frame" },
    ],
  },
  {
    slug: "nameplate",
    title: "Nameplate",
    summary: "Block letters standing on a desk plate.",
    button: "#ff5a36",
    settings: {
      ...shared,
      text: "OLIVER",
      fontId: "lilita-one",
      textColor: "#3b82f6",
      baseColor: "#1d4ed8",
      letterHeight: 22,
      textThickness: 8,
      baseThickness: 4,
    },
    fields: [
      { type: "text", label: "Text" },
      { type: "font" },
      { type: "number", key: "letterHeight", label: "Size", min: 12, max: 48, step: 1 },
      { type: "number", key: "textThickness", label: "Letter depth", min: 4, max: 16, step: 0.5 },
      { type: "number", key: "baseThickness", label: "Plate thickness", min: 2, max: 8, step: 0.5 },
      { type: "colors", text: "Letters", base: "Plate" },
    ],
  },
  {
    slug: "planter",
    title: "Planter",
    summary: "A ribbed pot sized by the inside diameter and height.",
    button: "#ff5a36",
    settings: {
      ...shared,
      text: "PLANT",
      textColor: "#ecfccb",
      baseColor: "#4d7c0f",
      letterHeight: 18,
      textThickness: 3,
      baseThickness: 2.4,
      innerDiameter: 100,
      innerHeight: 90,
      pattern: "vertical",
    },
    fields: [
      { type: "number", key: "innerDiameter", label: "Inside diameter", min: 40, max: 180, step: 1 },
      { type: "number", key: "innerHeight", label: "Inside height", min: 30, max: 180, step: 1 },
      {
        type: "select",
        label: "Pattern",
        options: [
          { value: "vertical", label: "Vertical" },
          { value: "square", label: "Square" },
          { value: "smooth", label: "Smooth" },
        ],
      },
      { type: "colors", text: "Rim", base: "Pot" },
    ],
  },
  {
    slug: "plant-label",
    title: "Plant Label",
    summary: "A stake with a name on top, for a pot or garden bed.",
    button: "#ff5a36",
    settings: {
      ...shared,
      text: "MINT",
      fontId: "lilita-one",
      textColor: "#166534",
      baseColor: "#86efac",
      letterHeight: 14,
      textThickness: 2.4,
      baseThickness: 2,
    },
    fields: [
      { type: "text", label: "Name" },
      { type: "font" },
      { type: "number", key: "letterHeight", label: "Letter height", min: 8, max: 28, step: 0.5 },
      { type: "number", key: "textThickness", label: "Thickness", min: 1.2, max: 4, step: 0.1 },
      { type: "colors", text: "Letters", base: "Stake" },
    ],
  },
  {
    slug: "magnet",
    title: "Magnet",
    summary: "A colored name on a smooth outline, with a magnet pocket on the back.",
    button: "#ff5a36",
    settings: {
      ...shared,
      text: "Amelia",
      fontId: "pacifico",
      textColor: "#2f6fed",
      baseColor: "#f6f3ee",
      letterHeight: 28,
      outline: 2.8,
      textThickness: 1.8,
      baseThickness: 3,
      magnetDiameter: 8,
    },
    fields: [
      { type: "text", label: "Name" },
      { type: "font" },
      { type: "charm" },
      { type: "number", key: "letterHeight", label: "Letter height", min: 12, max: 48, step: 0.5 },
      { type: "number", key: "outline", label: "Outline", min: 1.4, max: 6, step: 0.1 },
      { type: "number", key: "textThickness", label: "Letter thickness", min: 0.8, max: 3.2, step: 0.1 },
      { type: "number", key: "baseThickness", label: "Base thickness", min: 1.8, max: 6, step: 0.1 },
      { type: "number", key: "magnetDiameter", label: "Magnet diameter", min: 4, max: 18, step: 0.5 },
      { type: "colors", text: "Letters", base: "Outline" },
    ],
  },
  {
    slug: "wall-art",
    title: "Wall Art",
    summary: "Large letters on a backplate, with two mounting holes.",
    button: "#ff5a36",
    settings: {
      ...shared,
      text: "Wall Art",
      fontId: "pacifico",
      textColor: "#fafaf9",
      baseColor: "#e7e5e4",
      letterHeight: 40,
      textThickness: 3,
      baseThickness: 3,
    },
    fields: [
      { type: "text", label: "Text" },
      { type: "font" },
      { type: "number", key: "letterHeight", label: "Letter height", min: 20, max: 80, step: 1 },
      { type: "number", key: "textThickness", label: "Letter thickness", min: 1.5, max: 8, step: 0.1 },
      { type: "number", key: "baseThickness", label: "Backplate", min: 2, max: 6, step: 0.1 },
      { type: "colors", text: "Letters", base: "Backplate" },
    ],
  },
  {
    slug: "glass-marker",
    title: "Glass Marker",
    summary: "A small name on a clip that hangs on a glass.",
    button: "#ff5a36",
    settings: {
      ...shared,
      text: "SOFIA",
      fontId: "bangers",
      textColor: "#fb7185",
      baseColor: "#44403c",
      letterHeight: 10,
      textThickness: 2.4,
      baseThickness: 2,
      cableDiameter: 8,
    },
    fields: [
      { type: "text", label: "Name" },
      { type: "font" },
      { type: "number", key: "letterHeight", label: "Letter height", min: 7, max: 16, step: 0.5 },
      { type: "number", key: "cableDiameter", label: "Clip opening", min: 4, max: 14, step: 0.5 },
      { type: "colors", text: "Letters", base: "Clip" },
    ],
  },
  {
    slug: "headband",
    title: "Headband",
    summary: "Raised letters on a curved band.",
    button: "#ff5a36",
    settings: {
      ...shared,
      text: "NATHAN",
      fontId: "lilita-one",
      textColor: "#1d4ed8",
      baseColor: "#f8fafc",
      letterHeight: 12,
      textThickness: 2.6,
      baseThickness: 2.4,
    },
    fields: [
      { type: "text", label: "Name" },
      { type: "font" },
      { type: "number", key: "letterHeight", label: "Letter height", min: 8, max: 20, step: 0.5 },
      { type: "number", key: "textThickness", label: "Letter thickness", min: 1.2, max: 4, step: 0.1 },
      { type: "colors", text: "Letters", base: "Band" },
    ],
  },
];

export function productBySlug(slug: string) {
  return PRODUCTS.find((product) => product.slug === slug);
}
