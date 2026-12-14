"use client";

import { useEffect, useState } from "react";
import {
  CASE_EDIT_MODES,
  CASE_SAMPLES,
  type CaseEditMode,
  type CaseSample,
  type ProductSettings,
} from "@/lib/catalog";
import {
  CASE_SAMPLE,
  CASE_TEMPLATE_BODY,
  CASE_TEMPLATE_CAP,
  ensureCaseSample,
  ensureCaseTemplates,
  importedModel,
  importModel,
  isBuiltInCaseModel,
  MODEL_FORMATS,
  releaseImportedModel,
} from "@/lib/model-import";

type Props = {
  label: string;
  settings: ProductSettings;
  patch: (partial: Partial<ProductSettings>) => void;
  onError: (message: string | null) => void;
};

function normalizeAngle(degrees: number) {
  return ((degrees % 360) + 360) % 360;
}

function snapAngle(degrees: number) {
  return (Math.round(normalizeAngle(degrees) / 90) * 90) % 360;
}

export function CaseModelField({ label, settings, patch, onError }: Props) {
  const [importing, setImporting] = useState<"housing" | "cap" | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [templatesReady, setTemplatesReady] = useState(
    () => Boolean(importedModel(CASE_TEMPLATE_BODY) && importedModel(CASE_TEMPLATE_CAP)),
  );
  ensureCaseSample();
  const sample = settings.caseSample ?? "template";
  const housingLoaded = settings.modelId ? importedModel(settings.modelId) : null;
  const capLoaded = settings.caseCapModelId ? importedModel(settings.caseCapModelId) : null;
  const housingName =
    housingLoaded?.name ??
    (settings.modelId ? "Re-upload housing" : importedModel(CASE_SAMPLE)?.name ?? "Rounded block");
  const capName = settings.caseCapModelId ? capLoaded?.name ?? "Re-upload cap" : null;
  const decorate = (settings.caseEditMode ?? "full") === "decorate";
  const pendingName = pendingId ? importedModel(pendingId)?.name ?? "3D model" : "";
  const usingTemplateHousing = settings.modelId === CASE_TEMPLATE_BODY;
  const usingTemplateCap = !settings.caseCapModelId || settings.caseCapModelId === CASE_TEMPLATE_CAP;
  const usingDefaultTemplate = usingTemplateHousing && usingTemplateCap;
  const usingCustomUpload =
    Boolean(settings.modelId && !isBuiltInCaseModel(settings.modelId)) ||
    Boolean(settings.caseCapModelId && !isBuiltInCaseModel(settings.caseCapModelId));
  const hasHousing = Boolean(settings.modelId);
  const hasCap = Boolean(settings.caseCapModelId);
  const modelStatus = usingDefaultTemplate
    ? {
        label: "Using your default 3D model",
        detail: "New-bottle-case-Body + takip-Body template",
        active: true,
      }
    : usingCustomUpload
      ? {
          label: "Not using your default 3D model",
          detail: "Custom upload is active — switch Sample model back to Bottle case template to restore it",
          active: false,
        }
      : hasHousing || hasCap
        ? {
            label: "Partially using a 3D model",
            detail: [hasHousing ? "Housing loaded" : "Housing deleted", hasCap ? "cap loaded" : "cap deleted"].join(
              " · ",
            ),
            active: false,
          }
        : {
            label: "Not using your default 3D model",
            detail: "Rounded block sample is active",
            active: false,
          };

  function deleteHousing() {
    const previous = settings.modelId;
    if (!previous) return;
    const keepCap = Boolean(settings.caseCapModelId);
    patch({
      modelId: "",
      caseSample: keepCap ? (settings.caseSample ?? "template") : "block",
      caseEditMode: keepCap ? "decorate" : "full",
    });
    if (!isBuiltInCaseModel(previous)) releaseImportedModel(previous);
    onError(null);
  }

  function deleteCap() {
    const previous = settings.caseCapModelId;
    if (!previous) return;
    const keepHousing = Boolean(settings.modelId);
    patch({
      caseCapModelId: "",
      caseSample: keepHousing ? (settings.caseSample ?? "template") : "block",
      caseEditMode: keepHousing ? (settings.caseEditMode ?? "decorate") : "full",
    });
    if (!isBuiltInCaseModel(previous)) releaseImportedModel(previous);
    onError(null);
  }

  // Load the shipped bottle-case template. Install defaults only when both parts are empty
  // (first open). Do not undo an intentional Delete housing / Delete cap.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await ensureCaseTemplates();
        if (cancelled) return;
        setTemplatesReady(true);
        const nextSample = settings.caseSample ?? "template";
        const housingMissing = Boolean(settings.modelId && !importedModel(settings.modelId));
        const capMissing = Boolean(settings.caseCapModelId && !importedModel(settings.caseCapModelId));
        if (nextSample === "template" && !settings.modelId && !settings.caseCapModelId) {
          patch({
            modelId: CASE_TEMPLATE_BODY,
            caseCapModelId: CASE_TEMPLATE_CAP,
            caseSample: "template",
            caseEditMode: (settings.caseEditMode ?? "decorate") as CaseEditMode,
          });
          return;
        }
        if (housingMissing || capMissing) {
          const fixes: Partial<ProductSettings> = {};
          if (housingMissing && settings.modelId && !isBuiltInCaseModel(settings.modelId)) fixes.modelId = "";
          if (capMissing && settings.caseCapModelId && !isBuiltInCaseModel(settings.caseCapModelId)) {
            fixes.caseCapModelId = "";
          }
          if (nextSample === "block") {
            if (housingMissing) {
              fixes.modelId = "";
              fixes.caseEditMode = "full";
            }
            if (capMissing) fixes.caseCapModelId = "";
          }
          if (Object.keys(fixes).length) {
            patch(fixes);
            onError(null);
          }
        }
      } catch (reason) {
        if (!cancelled) {
          onError(reason instanceof Error ? reason.message : "Could not load the bottle-case template.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [settings.modelId, settings.caseCapModelId, settings.caseSample, settings.caseEditMode, patch, onError]);

  async function onUpload(file: File, part: "housing" | "cap") {
    setImporting(part);
    try {
      const modelId = await importModel(file);
      if (part === "cap") {
        const previous = settings.caseCapModelId;
        patch({ caseCapModelId: modelId });
        if (previous && !isBuiltInCaseModel(previous)) releaseImportedModel(previous);
      } else {
        const previous = settings.modelId;
        patch({ modelId, caseEditMode: settings.caseEditMode ?? "full", caseSample: settings.caseSample ?? "template" });
        if (previous && !isBuiltInCaseModel(previous)) releaseImportedModel(previous);
        setPendingId(modelId);
      }
      onError(null);
    } catch (reason) {
      onError(reason instanceof Error ? reason.message : "Could not read that 3D model.");
    } finally {
      setImporting(null);
    }
  }

  function chooseMode(mode: CaseEditMode) {
    if (!pendingId) return;
    patch({ caseEditMode: mode });
    setPendingId(null);
  }

  function chooseSample(next: CaseSample) {
    if (next === "template") {
      if (!templatesReady) {
        void ensureCaseTemplates()
          .then(() => {
            setTemplatesReady(true);
            patch({
              modelId: CASE_TEMPLATE_BODY,
              caseCapModelId: CASE_TEMPLATE_CAP,
              caseSample: "template",
              caseEditMode: "decorate",
            });
            onError(null);
          })
          .catch((reason) => {
            onError(reason instanceof Error ? reason.message : "Could not load the bottle-case template.");
          });
        return;
      }
      patch({
        modelId: CASE_TEMPLATE_BODY,
        caseCapModelId: CASE_TEMPLATE_CAP,
        caseSample: "template",
        caseEditMode: "decorate",
      });
      onError(null);
      return;
    }
    const previousHousing = settings.modelId;
    const previousCap = settings.caseCapModelId;
    patch({ modelId: "", caseCapModelId: "", caseSample: "block", caseEditMode: "full" });
    if (previousHousing && !isBuiltInCaseModel(previousHousing)) releaseImportedModel(previousHousing);
    if (previousCap && !isBuiltInCaseModel(previousCap)) releaseImportedModel(previousCap);
    onError(null);
  }

  return (
    <div className="mb-3 text-sm text-zinc-600">
      <span>{label}</span>
      <input
        id="bottle-case-housing-file"
        type="file"
        accept={MODEL_FORMATS}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void onUpload(file, "housing");
        }}
      />
      <input
        id="bottle-case-cap-file"
        type="file"
        accept={MODEL_FORMATS}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void onUpload(file, "cap");
        }}
      />

      <label className="mt-2 block text-sm text-zinc-600" htmlFor="bottle-case-sample">
        Sample model
        <select
          id="bottle-case-sample"
          value={sample}
          onChange={(event) => chooseSample(event.target.value as CaseSample)}
          className="mt-1 h-10 w-full rounded-lg border border-[#e6e7ec] bg-[#fafafa] px-2 text-sm text-zinc-700"
        >
          {CASE_SAMPLES.map((entry) => (
            <option key={entry.value} value={entry.value}>
              {entry.label}
            </option>
          ))}
        </select>
      </label>
      <span className="mt-1 block text-xs text-zinc-400">
        {CASE_SAMPLES.find((entry) => entry.value === sample)?.hint}
        {!templatesReady && sample === "template" ? " Loading template…" : ""}
      </span>

      <div
        className={`mt-2 rounded-lg border px-3 py-2 text-xs ${
          modelStatus.active
            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
            : "border-amber-200 bg-amber-50 text-amber-900"
        }`}
        role="status"
      >
        <span className="flex items-center gap-2 font-medium">
          <span
            className={`inline-block h-2 w-2 shrink-0 rounded-full ${modelStatus.active ? "bg-emerald-500" : "bg-amber-500"}`}
            aria-hidden
          />
          {modelStatus.label}
        </span>
        <span className="mt-0.5 block text-[11px] opacity-80">{modelStatus.detail}</span>
      </div>

      <div className="mt-3 rounded-lg border border-[#e6e7ec] bg-[#fafafa] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-zinc-700">Model rotation</span>
          <label className="flex items-center gap-2 text-xs text-zinc-600">
            <input
              type="checkbox"
              checked={settings.caseRotSnap ?? true}
              onChange={(event) => {
                const snap = event.target.checked;
                patch({
                  caseRotSnap: snap,
                  ...(snap
                    ? {
                        caseRotX: snapAngle(settings.caseRotX ?? 0),
                        caseRotY: snapAngle(settings.caseRotY ?? 0),
                        caseRotZ: snapAngle(settings.caseRotZ ?? 0),
                      }
                    : {}),
                });
              }}
              className="h-4 w-4 accent-blue-600"
            />
            Snap 90°
          </label>
        </div>
        <span className="mt-1 block text-xs text-zinc-400">
          Rotates housing, cap, pattern, and text together (0–360°). Use this to fix imports on the wrong axis. Snap jumps to 0 / 90 / 180 / 270.
        </span>
        {(["X", "Y", "Z"] as const).map((axis) => {
          const key = axis === "X" ? "caseRotX" : axis === "Y" ? "caseRotY" : "caseRotZ";
          const value = normalizeAngle(settings[key] ?? 0);
          const snapOn = settings.caseRotSnap ?? true;
          return (
            <div key={axis} className="mt-3">
              <div className="mb-1 flex items-center justify-between gap-2 text-xs text-zinc-600">
                <label htmlFor={`bottle-case-rot-${axis.toLowerCase()}`}>Rotate {axis}</label>
                <span className="tabular-nums text-zinc-500">{Math.round(value)}°</span>
              </div>
              <input
                id={`bottle-case-rot-${axis.toLowerCase()}`}
                type="range"
                min={0}
                max={360}
                step={snapOn ? 90 : 1}
                value={value}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  if (!Number.isFinite(next)) return;
                  patch({ [key]: snapOn ? snapAngle(next) : normalizeAngle(next) });
                }}
                className="h-2 w-full cursor-pointer accent-blue-600"
              />
              <div className="mt-1 flex flex-wrap gap-1">
                {[0, 90, 180, 270].map((angle) => (
                  <button
                    key={angle}
                    type="button"
                    onClick={() => patch({ [key]: angle })}
                    className={`h-7 rounded-md border px-2 text-[11px] tabular-nums ${
                      Math.round(value) === angle
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-[#e6e7ec] bg-white text-zinc-600 hover:bg-zinc-50"
                    }`}
                  >
                    {angle}°
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        <button
          type="button"
          onClick={() => patch({ caseRotX: 0, caseRotY: 0, caseRotZ: 0 })}
          className="mt-3 h-8 w-full rounded-lg border border-[#e6e7ec] bg-white text-xs text-zinc-700 hover:bg-zinc-50"
        >
          Reset rotation
        </button>
      </div>

      <div className="mt-3 grid gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="bottle-case-housing-file"
            className="inline-flex h-10 cursor-pointer items-center rounded-lg border border-[#e6e7ec] bg-white px-3 text-sm text-zinc-700 hover:bg-zinc-50"
          >
            {importing === "housing" ? "Reading…" : "Upload housing"}
          </label>
          <span className="min-w-0 truncate text-xs text-zinc-500" title={housingName}>
            {settings.modelId ? housingName : "No housing"}
          </span>
          {settings.modelId ? (
            <button
              type="button"
              onClick={deleteHousing}
              className="h-8 shrink-0 rounded-lg border border-red-200 bg-white px-3 text-xs text-red-700 hover:bg-red-50"
            >
              Delete housing
            </button>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="bottle-case-cap-file"
            className="inline-flex h-10 cursor-pointer items-center rounded-lg border border-[#e6e7ec] bg-white px-3 text-sm text-zinc-700 hover:bg-zinc-50"
          >
            {importing === "cap" ? "Reading…" : "Upload cap"}
          </label>
          <span className="min-w-0 truncate text-xs text-zinc-500" title={capName ?? "No cap"}>
            {capName ?? "No cap"}
          </span>
          {settings.caseCapModelId ? (
            <button
              type="button"
              onClick={deleteCap}
              className="h-8 shrink-0 rounded-lg border border-red-200 bg-white px-3 text-xs text-red-700 hover:bg-red-50"
            >
              Delete cap
            </button>
          ) : null}
        </div>
      </div>

      <label className="mt-3 block text-sm text-zinc-600" htmlFor="bottle-case-edit-mode">
        After import
        <select
          id="bottle-case-edit-mode"
          value={settings.caseEditMode ?? "full"}
          onChange={(event) => patch({ caseEditMode: event.target.value as CaseEditMode })}
          className="mt-1 h-10 w-full rounded-lg border border-[#e6e7ec] bg-[#fafafa] px-2 text-sm text-zinc-700"
        >
          {CASE_EDIT_MODES.map((entry) => (
            <option key={entry.value} value={entry.value}>
              {entry.label}
            </option>
          ))}
        </select>
      </label>
      <span className="mt-1 block text-xs text-zinc-400">
        {CASE_EDIT_MODES.find((entry) => entry.value === (settings.caseEditMode ?? "full"))?.hint}
      </span>

      <span className="mt-2 block text-xs text-zinc-400">
        {decorate
          ? "STL, OBJ, GLB, glTF, or 3MF solid meshes (not sketches). Your upload or the bottle-case template is the case — case texture and raised text apply on it."
          : `STL, OBJ, GLB, glTF, or 3MF solid meshes, standing upright. Your upload is the case shape. Optional cap upload stacks on the housing. Housing height and cap height add up to the closed case: now ${settings.caseHousingHeight} + ${settings.caseCapHeight} = ${settings.caseHousingHeight + settings.caseCapHeight} mm. Set Lip height to 0 for flat, flush faces.`}
      </span>

      {!decorate ? (
        <>
          <label className="mt-3 flex items-center justify-between gap-2">
            <span>Keyring loop</span>
            <input
              type="checkbox"
              checked={settings.caseLoop}
              onChange={(event) => patch({ caseLoop: event.target.checked })}
              className="h-4 w-4 accent-blue-600"
            />
          </label>
          <span className="block text-xs text-zinc-400">
            A loop on top of the cap for a keyring, its sides curved down into the cap so the keyring slides to the
            cap and the loop holds it.
          </span>
          <label className="mt-3 flex items-center justify-between gap-2">
            <span>Bottom push hole</span>
            <input
              type="checkbox"
              checked={settings.casePushHole}
              onChange={(event) => patch({ casePushHole: event.target.checked })}
              className="h-4 w-4 accent-blue-600"
            />
          </label>
          <span className="block text-xs text-zinc-400">
            An opening through the housing floor lets you push the bottle out. Adjust its diameter below.
          </span>
        </>
      ) : null}

      {decorate && !settings.caseCapModelId ? null : (
        <>
          <label className="mt-3 flex items-center justify-between gap-2">
            <span>Preview closed</span>
            <input
              type="checkbox"
              checked={settings.caseAssembled}
              onChange={(event) => patch({ caseAssembled: event.target.checked })}
              className="h-4 w-4 accent-blue-600"
            />
          </label>
          <span className="block text-xs text-zinc-400">
            Shows the cap on the housing. The download always lays both parts flat, side by side.
          </span>
        </>
      )}

      {pendingId ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bottle-case-mode-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#e6e7ec] bg-white p-5 shadow-xl">
            <h2 id="bottle-case-mode-title" className="text-base font-semibold text-zinc-900">
              How do you want to use this model?
            </h2>
            <p className="mt-1 text-sm text-zinc-500" title={pendingName}>
              <span className="font-medium text-zinc-700">{pendingName}</span> is ready. Pick what you will edit.
            </p>
            <div className="mt-4 grid gap-2">
              {CASE_EDIT_MODES.map((entry) => (
                <button
                  key={entry.value}
                  type="button"
                  onClick={() => chooseMode(entry.value)}
                  className="rounded-xl border border-[#e6e7ec] bg-[#fafafa] px-4 py-3 text-left hover:border-zinc-400 hover:bg-white"
                >
                  <span className="block text-sm font-medium text-zinc-900">{entry.label}</span>
                  <span className="mt-0.5 block text-xs text-zinc-500">{entry.hint}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPendingId(null)}
              className="mt-3 h-9 w-full rounded-lg border border-[#e6e7ec] bg-white text-sm text-zinc-600 hover:bg-zinc-50"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
