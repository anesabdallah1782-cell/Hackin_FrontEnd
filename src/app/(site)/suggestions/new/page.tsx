"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { api, ApiError } from "@/lib/api";
import { useRequireAuth } from "@/lib/hooks";

const MAX_MB = 8;
const ACCEPT = "image/jpeg,image/png";

type Result = { kind: "accepted" } | { kind: "refused" } | { kind: "error"; message: string };

function SuggestionForm() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [location, setLocation] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  function pick(f: File | undefined) {
    setResult(null);
    if (!f) return;
    if (!ACCEPT.split(",").includes(f.type)) {
      setResult({ kind: "error", message: "Only JPG and PNG images are accepted" });
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setResult({ kind: "error", message: `The image must be at most ${MAX_MB} MB` });
      return;
    }
    setFile(f);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setResult({ kind: "error", message: "Upload an image of the place" });
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      await api.createSuggestion(file, location.trim());
      setResult({ kind: "accepted" });
      setFile(null);
      setLocation("");
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      if (err instanceof ApiError && err.code === "image_not_dirty") setResult({ kind: "refused" });
      else setResult({ kind: "error", message: err instanceof Error ? err.message : "Could not send the suggestion" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex w-full max-w-[1092px] flex-col items-center">
      <form
        onSubmit={submit}
        className="w-full rounded-[40px] bg-brand px-5 pb-5 pt-6 shadow-[0_11px_11px_rgba(0,0,0,0.16)] md:px-[30px]"
      >
        <h1 className="text-center text-[32px] font-bold text-forest">Citizen&apos;s suggestion</h1>
        <p className="mt-2 text-center text-base font-medium text-forest">Suggest a dirty location to clean</p>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            pick(e.dataTransfer.files[0]);
          }}
          className={`relative mt-9 grid h-[300px] w-full place-items-center overflow-hidden rounded-[20px] bg-upload transition ${
            dragging ? "ring-4 ring-forest/40" : ""
          }`}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- local blob: preview
            <img src={preview} alt="Selected photo" className="absolute inset-0 h-full w-full object-contain" />
          ) : (
            <span className="text-[40px] font-normal text-placeholder/70 md:text-[64px]">+ Upload an image</span>
          )}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => pick(e.target.files?.[0])}
        />
        {file && (
          <p className="mt-2 text-center text-sm text-forest">
            {file.name} ·{" "}
            <button type="button" className="underline" onClick={() => inputRef.current?.click()}>
              change
            </button>
          </p>
        )}

        <input
          required
          maxLength={300}
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="mt-9 h-11 w-full rounded-[20px] bg-upload px-5 text-base text-black placeholder:text-placeholder focus:outline-none focus:ring-2 focus:ring-forest/40"
        />

        <button
          type="submit"
          disabled={busy}
          className="mt-[37px] h-[60px] w-full rounded-[26px] border border-black bg-mint text-xl text-black transition hover:brightness-95 disabled:opacity-60"
        >
          {busy ? "Checking the photo…" : "Submit"}
        </button>
      </form>

      <div className="min-h-[52px] pt-4 text-center text-[15px] font-bold" aria-live="polite">
        {result?.kind === "refused" && <p className="text-[#ff0004]">Suggestion refused</p>}
        {result?.kind === "accepted" && <p className="text-forest">Suggestion accepted</p>}
        {result?.kind === "error" && <p className="text-[#ff0004]">{result.message}</p>}
      </div>
    </div>
  );
}

export default function SuggestLocationPage() {
  const allowed = useRequireAuth("citizen");
  return (
    <div className="flex flex-1 justify-center px-5 pt-[14px]">
      {allowed ? <SuggestionForm /> : <p className="py-20 text-muted">Loading…</p>}
    </div>
  );
}
