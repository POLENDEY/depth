"use client";

import { useMemo, useRef, useState } from "react";
import type { CapFace, HousingFace, ProductSettings } from "@/lib/catalog";
import { bounds, type Pt } from "@/lib/clicker-layout";
import {
  clickerPlan,
  CUT,
  cutFrameModel,
  ensureSampleModel,
  importedModel,
  importModel,
  isTiltedCut,
  MAX_SIZE,
  MODEL_FORMATS,
  releaseImportedModel,
  SAMPLE_MODEL,
  sliceRings,
  smallestSize,
  switchArea,
} from "@/lib/model-import";

type Props = {
  slug: string;
  label: string;
  settings: ProductSettings;
  patch: (partial: Partial<ProductSettings>) => void;
  onError: (message: string | null) => void;
};

const MAP_MARGIN = 4;
const CUT_PRESETS = [
  { label: "Flat", tilt: 0, turn: 0 },
  { label: "Left | right", tilt: 90, turn: 0 },
  { label: "Front | back", tilt: 90, turn: 90 },
];

// Which way each part's red cut face points on the print bed.
const HOUSING_FACES: { value: HousingFace; label: string; title: string }[] = [
  { value: "bottom", label: "↑ Up", title: "Red cut face up to the sky, bottom on the plate" },
  { value: "cut", label: "↓ Down", title: "Red cut face down on the plate" },
];
const CAP_FACES: { value: CapFace; label: string; title: string }[] = [
  { value: "top", label: "↑ Up", title: "Red cut face up to the sky, top on the plate" },
  { value: "cut", label: "↓ Down", title: "Red cut face down on the plate" },
];

function faceHint(housing: HousingFace, cap: CapFace, tilted: boolean) {
  const housingNote =
    housing === "cut"
      ? "Housing face down: a flat base, but the switch pocket and keyring tab need supports."
      : "Housing face up: the pocket opens to the sky with no supports inside, but a rounded bottom needs supports.";
  const capNote =
    cap === "cut"
      ? "Cap face down: stands on its plug, and the top prints clean with no supports."
      : "Cap face up: lies on its top, so a rounded top needs supports and shows marks.";
  return `${housingNote} ${capNote}${tilted ? " With a tilted cut, the preview keeps the housing in the model's pose; the download uses this choice." : ""}`;
}

function FaceChoice<Value extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: Value;
  options: { value: Value; label: string; title: string }[];
  onChange: (value: Value) => void;
}) {
  return (
    <div className="mt-3 flex items-center justify-between gap-2">
      <span>{label}</span>
      <div className="flex gap-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            title={option.title}
            aria-label={`${label}: ${option.title}`}
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className="h-8 rounded-lg border border-[#e6e7ec] bg-white px-2 text-xs text-zinc-700 hover:bg-zinc-50 aria-pressed:border-blue-600 aria-pressed:text-blue-700"
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ModelField({ slug, label, settings, patch, onError }: Props) {
  const [importing, setImporting] = useState(false);
  const [dragging, setDragging] = useState<{ offset: Pt; at: Pt } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const id = settings.modelId || SAMPLE_MODEL;
  const tilt = settings.modelCutTilt ?? 0;
  const turn = settings.modelCutTurn ?? 0;

  const planned = useMemo(() => {
    try {
      ensureSampleModel();
      const least = smallestSize(id);
      const plan = clickerPlan(cutFrameModel(id, tilt, turn), settings.housingSize, settings.modelCut, settings.modelSwitch);
      return { least, plan, section: sliceRings(plan, plan.cut), area: switchArea(plan), error: null };
    } catch (reason) {
      return { least: null, plan: null, section: [], area: [], error: reason instanceof Error ? reason.message : "Could not fit a switch." };
    }
  }, [id, tilt, turn, settings.housingSize, settings.modelCut, settings.modelSwitch]);
  const { plan } = planned;
  const name = importedModel(id)?.name ?? "Star";

  function turnCut(nextTilt: number, nextTurn: number) {
    if (nextTilt === tilt && nextTurn === turn) return;
    patch({ modelCutTilt: nextTilt, modelCutTurn: nextTurn, modelSwitch: null, modelCutParts: null });
  }

  async function onUpload(file: File) {
    setImporting(true);
    try {
      const modelId = await importModel(file);
      const previous = settings.modelId;
      patch({ modelId, modelHole: null, modelCut: 0, modelSwitch: null, modelCutTilt: 0, modelCutTurn: 0, modelCutParts: null });
      releaseImportedModel(previous);
      onError(null);
    } catch (reason) {
      onError(reason instanceof Error ? reason.message : "Could not read that 3D model.");
    } finally {
      setImporting(false);
    }
  }

  function toMap(event: React.PointerEvent): Pt | null {
    const matrix = svg.current?.getScreenCTM();
    if (!matrix) return null;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return { x: point.x, y: -point.y };
  }

  const box = planned.section.length ? bounds(planned.section.flat()) : null;
  const viewBox = box
    ? `${box.minX - MAP_MARGIN} ${-box.maxY - MAP_MARGIN} ${box.maxX - box.minX + MAP_MARGIN * 2} ${box.maxY - box.minY + MAP_MARGIN * 2}`
    : "0 0 1 1";
  const path = (rings: Pt[][]) =>
    rings.map((ring) => `M${ring.map((point) => `${point.x.toFixed(2)},${(-point.y).toFixed(2)}`).join("L")}Z`).join("");
  const at = dragging?.at ?? plan?.at ?? { x: 0, y: 0 };
  const half = CUT.hollow / 2;

  return (
    <div className="mb-3 text-sm text-zinc-600">
      <span>{label}</span>
      <input
        id={`${slug}-model-file`}
        type="file"
        accept={MODEL_FORMATS}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void onUpload(file);
        }}
      />
      <div className="mt-1 flex items-center gap-2">
        <label
          htmlFor={`${slug}-model-file`}
          className="inline-flex h-10 cursor-pointer items-center rounded-lg border border-[#e6e7ec] bg-white px-3 text-sm text-zinc-700 hover:bg-zinc-50"
        >
          {importing ? "Reading and repairing…" : "Upload 3D model"}
        </label>
        <span className="min-w-0 truncate text-xs text-zinc-500" title={name}>
          {settings.modelId ? name : `Sample: ${name}`}
        </span>
      </div>
      <span className="mt-1 block text-xs text-zinc-400">
        STL, OBJ, GLB, glTF, or 3MF. Gaps and loose surfaces are repaired automatically. It&apos;s cut in two: the top clicks
        down on a switch hidden in the bottom. Use Edit cut in the preview to turn the cut at any angle and pick which pieces
        click.
      </span>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span>Cut angle</span>
        <div className="flex gap-1">
          {CUT_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              aria-pressed={tilt === preset.tilt && turn === preset.turn}
              onClick={() => turnCut(preset.tilt, preset.turn)}
              className="h-8 rounded-lg border border-[#e6e7ec] bg-white px-2 text-xs text-zinc-700 hover:bg-zinc-50 aria-pressed:border-blue-600 aria-pressed:text-blue-700"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
      <SliderRow
        label="Tilt"
        unit="°"
        min={0}
        max={180}
        step={1}
        value={Math.round(tilt)}
        onChange={(value) => turnCut(value, turn)}
        hint="How far the cut leans from flat: 90° cuts straight down the side, 180° flips the cap to the bottom."
      />
      <SliderRow
        label="Turn"
        unit="°"
        min={0}
        max={359}
        step={1}
        value={Math.round(turn)}
        onChange={(value) => turnCut(tilt, value)}
        hint="Which way the lean faces, around the model."
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-xs text-zinc-500">
          {settings.modelCutParts?.length
            ? `Cap: ${settings.modelCutParts.length} picked piece${settings.modelCutParts.length > 1 ? "s" : ""}`
            : "Cap: the biggest piece over the cut"}
        </span>
        <button
          type="button"
          disabled={!settings.modelCutParts?.length}
          onClick={() => patch({ modelCutParts: null, modelSwitch: null })}
          className="h-8 rounded-lg border border-[#e6e7ec] bg-white px-3 text-xs text-zinc-700 hover:bg-zinc-50 disabled:opacity-40"
        >
          Auto
        </button>
      </div>
      <FaceChoice
        label="Housing's red cut face"
        value={settings.housingFace ?? "cut"}
        options={HOUSING_FACES}
        onChange={(housingFace) => patch({ housingFace })}
      />
      <FaceChoice
        label="Cap's red cut face"
        value={settings.capFace ?? "cut"}
        options={CAP_FACES}
        onChange={(capFace) => patch({ capFace })}
      />
      <span className="mt-1 block text-xs text-zinc-400">
        {faceHint(settings.housingFace ?? "cut", settings.capFace ?? "cut", isTiltedCut(tilt))}
      </span>
      {planned.error ? <span className="mt-2 block text-xs text-red-500">{planned.error}</span> : null}

      {plan && planned.least ? (
        <SliderRow
          label="Object size"
          min={planned.least}
          max={MAX_SIZE}
          step={1}
          value={Math.round(plan.size)}
          onChange={(value) => patch({ housingSize: value })}
          hint={`Longest side from above. Smallest that still hides the switch: ${planned.least} mm.`}
        />
      ) : null}

      {plan && plan.cuts.length ? (
        <SliderRow
          label="Cut height"
          min={Math.floor(plan.cuts[0] * 2) / 2}
          max={Math.ceil(plan.cuts[plan.cuts.length - 1] * 2) / 2}
          step={0.5}
          value={Math.round(plan.cut * 2) / 2}
          onChange={(value) => patch({ modelCut: value / plan.height })}
          hint={`From the bottom, of ${plan.height.toFixed(0)} mm. Only heights where the switch fits are allowed; you can also drag the cut in the preview.`}
        />
      ) : null}

      {plan && box ? (
        <div className="mt-3">
          <div className="flex items-center justify-between">
            <span>Switch spot</span>
            <button
              type="button"
              disabled={!settings.modelSwitch}
              onClick={() => patch({ modelSwitch: null })}
              className="h-8 rounded-lg border border-[#e6e7ec] bg-white px-3 text-xs text-zinc-700 hover:bg-zinc-50 disabled:opacity-40"
            >
              Auto
            </button>
          </div>
          <svg
            ref={svg}
            viewBox={viewBox}
            className="mt-1 h-44 w-full touch-none select-none rounded-lg border border-[#e6e7ec] bg-[#fafafa]"
            onPointerMove={(event) => {
              if (!dragging) return;
              const point = toMap(event);
              if (point) setDragging({ ...dragging, at: { x: point.x - dragging.offset.x, y: point.y - dragging.offset.y } });
            }}
            onPointerUp={() => {
              if (!dragging) return;
              patch({ modelSwitch: { x: dragging.at.x / plan.scale, y: dragging.at.y / plan.scale } });
              setDragging(null);
            }}
            onPointerCancel={() => setDragging(null)}
          >
            <path d={path(planned.section)} fill="#e4e4e7" fillRule="evenodd" stroke="#a1a1aa" strokeWidth={0.4} />
            <path d={path(planned.area)} fill="#2563eb" fillOpacity={0.12} fillRule="evenodd" />
            <g
              role="button"
              aria-label="Move the switch"
              className="cursor-grab"
              onPointerDown={(event) => {
                const point = toMap(event);
                if (!point) return;
                svg.current?.setPointerCapture(event.pointerId);
                setDragging({ offset: { x: point.x - at.x, y: point.y - at.y }, at });
              }}
            >
              <rect
                x={at.x - half}
                y={-at.y - half}
                width={half * 2}
                height={half * 2}
                rx={1}
                fill="#ffffff"
                stroke="#2563eb"
                strokeWidth={0.6}
                strokeDasharray="2 1"
              />
              <path
                d={`M${at.x - 2.1},${-at.y}H${at.x + 2.1}M${at.x},${-at.y - 2.1}V${-at.y + 2.1}`}
                stroke="#2563eb"
                strokeWidth={1.2}
                strokeLinecap="round"
              />
            </g>
          </svg>
          <span className="mt-1 block text-xs text-zinc-400">
            The slice at the cut. Drag the switch anywhere in the blue area; it snaps back in if it&apos;s too close to an edge.
          </span>
        </div>
      ) : null}
    </div>
  );
}

function SliderRow({
  label,
  min,
  max,
  step,
  value,
  onChange,
  hint,
  unit = "mm",
}: {
  label: string;
  unit?: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  hint: string;
}) {
  const shown = Math.min(max, Math.max(min, value));
  return (
    <>
      <label className="mt-3 flex items-center gap-2">
        <span className="w-20 shrink-0">{label}</span>
        <input
          aria-label={label}
          type="range"
          min={min}
          max={max}
          step={step}
          value={shown}
          onChange={(event) => onChange(Number(event.target.value))}
          className="min-w-0 flex-1 accent-blue-600"
        />
        <input
          key={shown}
          aria-label={`${label} in ${unit === "°" ? "degrees" : unit}`}
          type="number"
          min={min}
          max={max}
          step={step}
          defaultValue={shown}
          onBlur={(event) => {
            const next = Math.min(max, Math.max(min, Number(event.target.value) || min));
            onChange(next);
            event.target.value = String(next);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          className="h-8 w-16 rounded-lg border border-[#e6e7ec] bg-[#fafafa] px-2 text-sm"
        />
        <span className="w-5 text-xs text-zinc-400">{unit}</span>
      </label>
      <span className="block text-xs text-zinc-400">{hint}</span>
    </>
  );
}
