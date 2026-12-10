"use client";

import { useEffect, useState } from "react";
import {
  CASE_EDIT_MODES,
  type CaseEditMode,
  type ProductSettings,
} from "@/lib/catalog";
import {
  CASE_SAMPLE,
  ensureCaseSample,
  importedModel,
  importModel,
  MODEL_FORMATS,
  releaseImportedModel,
} from "@/lib/model-import";

type Props = {
  label: string;
  settings: ProductSettings;
  patch: (partial: Partial<ProductSettings>) => void;
  onError: (message: string | null) => void;
};

export function CaseModelField({ label, settings, patch, onError }: Props) {
  const [importing, setImporting] = useState<"housing" | "cap" | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  ensureCaseSample();
  const housingLoaded = settings.modelId ? importedModel(settings.modelId) : null;
  const capLoaded = settings.caseCapModelId ? importedModel(settings.caseCapModelId) : null;
  const housingName = housingLoaded?.name ?? (settings.modelId ? "Re-upload housing" : importedModel(CASE_SAMPLE)?.name ?? "Rounded block");
  const capName = settings.caseCapModelId ? capLoaded?.name ?? "Re-upload cap" : null;
  const decorate = (settings.caseEditMode ?? "full") === "decorate";
  const pendingName = pendingId ? importedModel(pendingId)?.name ?? "3D model" : "";

  // Settings keep model IDs across reloads; mesh bytes do not. Drop stale IDs so upload works.
  useEffect(() => {
    const staleHousing = Boolean(settings.modelId && !importedModel(settings.modelId));
    const staleCap = Boolean(settings.caseCapModelId && !importedModel(settings.caseCapModelId));
    if (!staleHousing && !staleCap) return;
    patch({
      ...(staleHousing ? { modelId: "", caseEditMode: "full" as CaseEditMode } : {}),
      ...(staleCap ? { caseCapModelId: "" } : {}),
    });
    onError(
      staleHousing && staleCap
        ? "Your housing and cap were cleared after reload — upload them again."
        : staleHousing
          ? "Your housing model was cleared after reload — upload it again."
          : "Your cap model was cleared after reload — upload it again.",
    );
  }, [settings.modelId, settings.caseCapModelId, patch, onError]);

  async function onUpload(file: File, part: "housing" | "cap") {
    setImporting(part);
    try {
      const modelId = await importModel(file);
      if (part === "cap") {
        const previous = settings.caseCapModelId;
        patch({ caseCapModelId: modelId });
        releaseImportedModel(previous);
      } else {
        const previous = settings.modelId;
        // Replace the current housing right away so the sample/old mesh leaves the preview.
        patch({ modelId, caseEditMode: settings.caseEditMode ?? "full" });
        releaseImportedModel(previous);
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

      <div className="mt-1 grid gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="bottle-case-housing-file"
            className="inline-flex h-10 cursor-pointer items-center rounded-lg border border-[#e6e7ec] bg-white px-3 text-sm text-zinc-700 hover:bg-zinc-50"
          >
            {importing === "housing" ? "Reading…" : "Upload housing"}
          </label>
          <span className="min-w-0 truncate text-xs text-zinc-500" title={housingName}>
            {settings.modelId ? housingName : `Sample: ${housingName}`}
          </span>
          {settings.modelId ? (
            <button
              type="button"
              onClick={() => {
                const previous = settings.modelId;
                patch({ modelId: "", caseEditMode: "full" });
                releaseImportedModel(previous);
              }}
              className="h-8 shrink-0 rounded-lg border border-[#e6e7ec] bg-white px-3 text-xs text-zinc-700 hover:bg-zinc-50"
            >
              Use sample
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
          <span className="min-w-0 truncate text-xs text-zinc-500" title={capName ?? "Same as housing"}>
            {capName ?? "Optional — same shape as housing if empty"}
          </span>
          {settings.caseCapModelId ? (
            <button
              type="button"
              onClick={() => {
                const previous = settings.caseCapModelId;
                patch({ caseCapModelId: "" });
                releaseImportedModel(previous);
              }}
              className="h-8 shrink-0 rounded-lg border border-[#e6e7ec] bg-white px-3 text-xs text-zinc-700 hover:bg-zinc-50"
            >
              Clear cap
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
          ? "STL, OBJ, GLB, glTF, or 3MF solid meshes (not sketches). Your upload is the case — case texture and raised text apply on it. Upload a cap separately if you need one."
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
