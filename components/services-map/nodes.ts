import { focus, serviceNotes, type FocusArea } from "@/lib/site";
import type { MapArea } from "./HexBadge";
import type { GlyphName } from "./ServiceGlyphs";

/* The six focus areas from lib/site.ts placed on the map. Adding a service is still a one-line change in lib/site.ts
   (its one-line note is optional, in `serviceNotes`); give it a glyph below or it gets its area's glyph.
   The board is drawn on a 400 × 300 grid (the SVG viewBox); x and y below are in % of that. */

export type MapNode = {
  id: string;
  area: MapArea;
  title: string;
  text: string;
  services: { name: string; glyph: GlyphName; note?: string }[];
  /** Centre on the board, in % of its width and height (stages) or the band's middle (bands). */
  x: number;
  y: number;
  /** A build step on the main line (stage, numbered 1–4) or a layer that spans every step (band, top or bottom). */
  kind: "stage" | "band";
  step?: number;
  /** The area this one leads to: the panel offers a button to it, and a light runs along the path between them. */
  next?: string;
  /** "Leads to" (the next stage in the flow) or "Next" (simply the next area in the list). */
  nextWord: "Leads to" | "Next";
};

/** A line glyph per AWS service (generic ideas, not AWS logos). */
const GLYPH: Record<string, GlyphName> = {
  "Amazon S3": "data", "AWS Glue": "pipeline", "Amazon Athena": "prompt",
  "Amazon SageMaker AI": "compute", "SageMaker JumpStart": "model", "SageMaker Canvas": "evaluate",
  "Amazon Bedrock": "spark", "Bedrock Knowledge Bases": "vector", "Amazon Q": "prompt",
  "Amazon Bedrock Agents": "agent", "AWS Step Functions": "pipeline", "AWS Lambda": "compute",
  "Amazon Bedrock Guardrails": "guardrail", "SageMaker Clarify": "evaluate",
  "SageMaker Pipelines": "pipeline", "SageMaker Model Monitor": "evaluate", "Amazon CloudWatch": "cloud",
};

/* Grid (viewBox units): stage centres, the main line, the two bands. */
export const W = 400, H = 276;
export const STAGE_X = [66, 155.3, 244.7, 334];
export const LINE_Y = 112;
export const TOP_BAND = { y: 12, h: 38 };
export const BOTTOM_BAND = { y: 226, h: 38 };
/** Half a hexagon's width: the main line runs between the hexagons' edges, not through them. */
const HEX_HALF = 31;
const HEX_TOP = 78, LABEL_BOTTOM = 180, SVC_Y = 200;

function node(id: string, a: FocusArea, area: MapArea, glyph: GlyphName, x: number, y: number, kind: MapNode["kind"], step?: number, next?: string, nextWord: MapNode["nextWord"] = "Leads to"): MapNode {
  return {
    id, area, kind, step, next, nextWord, title: a.title,
    x: (x / W) * 100, y: (y / H) * 100,
    text: a.text.endsWith(".") ? a.text : `${a.text}.`,
    services: a.services.map((s) => ({ name: s, glyph: GLYPH[s] ?? glyph, note: serviceNotes[s] })),
  };
}

const [data, ml, gen, agents] = focus.pipeline;

/** In reading and arrow-key order: the four steps left to right, then Responsible AI (top band), then Cloud & MLOps (bottom band). */
export const NODES: MapNode[] = [
  node("data", data, "data", "data", STAGE_X[0], LINE_Y, "stage", 1, "ml"),
  node("ml", ml, "ml", "model", STAGE_X[1], LINE_Y, "stage", 2, "gen"),
  node("gen", gen, "genai", "spark", STAGE_X[2], LINE_Y, "stage", 3, "agents"),
  node("agents", agents, "agents", "agent", STAGE_X[3], LINE_Y, "stage", 4, "ops"),
  node("guard", focus.guard, "responsible", "guardrail", W / 2, TOP_BAND.y + TOP_BAND.h / 2, "band", undefined, "ops", "Next"),
  node("ops", focus.loop, "mlops", "pipeline", W / 2, BOTTOM_BAND.y + BOTTOM_BAND.h / 2, "band", undefined, "data"),
];

/* Paths, all in viewBox units. */
const seg = (i: number) => `M${STAGE_X[i] + HEX_HALF} ${LINE_Y}H${STAGE_X[i + 1] - HEX_HALF}`;
/** The main line between the steps; segment i joins step i+1 to step i+2. */
export const SEGMENTS = [0, 1, 2].map(seg);
/** A small arrowhead in the middle of each visible stretch of the main line (the direction you build in). */
export const CHEVRONS = [0, 1, 2].map((i) => {
  const m = (STAGE_X[i] + STAGE_X[i + 1]) / 2;
  return `M${m - 3.5} ${LINE_Y - 6}L${m + 2.5} ${LINE_Y}L${m - 3.5} ${LINE_Y + 6}`;
});
/** Responsible AI reaches down to every step; Cloud & MLOps runs under every step. */
export const TOP_TICKS = STAGE_X.map((x) => `M${x} ${TOP_BAND.y + TOP_BAND.h}V${HEX_TOP}`);
export const BOTTOM_TICKS = STAGE_X.map((x) => `M${x} ${BOTTOM_BAND.y}V${LABEL_BOTTOM}`);

/** The path a light runs along when an area is chosen: from it to the area it leads to. */
export const SIGNAL: Record<string, string> = {
  data: seg(0), ml: seg(1), gen: seg(2),
  agents: `M${STAGE_X[3]} ${LABEL_BOTTOM}V${BOTTOM_BAND.y}`,
  ops: `M${STAGE_X[0]} ${BOTTOM_BAND.y}V${LABEL_BOTTOM}`,
};

/** Where the chosen area's services sit: fanned out under a step, or along the right end of a band (in %). */
export function servicePoints(n: MapNode): { x: number; y: number; from: string }[] {
  const k = n.services.length;
  if (n.kind === "stage") {
    const cx = STAGE_X[(n.step ?? 1) - 1];
    return n.services.map((_, j) => {
      const x = cx + (j - (k - 1) / 2) * 27;
      return { x: (x / W) * 100, y: (SVC_Y / H) * 100, from: `M${cx} ${LABEL_BOTTOM - 2}C${cx} ${SVC_Y - 10} ${x} ${SVC_Y - 18} ${x} ${SVC_Y}` };
    });
  }
  const band = n.id === "guard" ? TOP_BAND : BOTTOM_BAND;
  const y = band.y + band.h / 2;
  return n.services.map((_, j) => {
    const x = 360 - (k - 1 - j) * 30;
    return { x: (x / W) * 100, y: (y / H) * 100, from: "" };
  });
}
