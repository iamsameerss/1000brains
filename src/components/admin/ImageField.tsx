"use client";

import { useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Upload, X } from "lucide-react";
import { uploadImage } from "@/lib/upload-client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { inputBase } from "@/components/admin/kit/fields";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif";

function useUpload(onDone: (url: string) => void) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function handle(file: File | undefined) {
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      onDone(await uploadImage(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Try a smaller JPG or PNG.");
    } finally {
      setUploading(false);
      if (input.current) input.current.value = "";
    }
  }

  const fileInput = <input ref={input} type="file" accept={ACCEPT} className="hidden" onChange={(e) => handle(e.target.files?.[0])} />;
  return { uploading, error, pick: () => input.current?.click(), fileInput };
}

/**
 * One picture: upload it from the computer or paste a link. Shown as a print
 * with a preview, so it is clear what will appear on the site.
 */
export default function ImageField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  hint?: React.ReactNode;
}) {
  const id = useId();
  const up = useUpload(onChange);

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="flex items-center gap-1.5 text-sm font-medium">
        {label}
        <span className="text-xs font-normal text-muted">(optional)</span>
      </label>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <button
          type="button"
          onClick={up.pick}
          aria-label={value ? "Replace the picture" : "Upload a picture"}
          className="group relative grid aspect-[4/3] w-full shrink-0 place-items-center overflow-hidden rounded-md border-2 border-dashed border-ink/20 bg-surface-alt text-muted transition-colors hover:border-accent hover:text-accent sm:w-44"
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of any URL
            <img src={value} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-1 text-xs">
              <ImagePlus className="size-6" />
              Click to upload
            </span>
          )}
          {up.uploading && (
            <span className="absolute inset-0 grid place-items-center bg-paper/80">
              <Loader2 className="size-5 animate-spin text-accent" />
            </span>
          )}
        </button>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={up.pick} disabled={up.uploading}>
              <Upload />
              {value ? "Replace picture" : "Upload from computer"}
            </Button>
            {value && (
              <Button type="button" size="sm" variant="ghost" onClick={() => onChange("")} className="text-muted hover:text-red-600">
                <X />
                Remove
              </Button>
            )}
          </div>
          <input
            id={id}
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="…or paste a link: https://…"
            className={cn(inputBase, "h-9 text-xs")}
          />
          <p className="text-xs leading-relaxed text-muted">{hint ?? "JPG, PNG or WebP. Landscape pictures look best."}</p>
          {up.error && <p className="text-xs text-red-600 dark:text-red-400">{up.error}</p>}
        </div>
      </div>
      {up.fileInput}
    </div>
  );
}

/** Several pictures; the first one is the cover. */
export function ImageListField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string[];
  onChange: (urls: string[]) => void;
  hint?: React.ReactNode;
}) {
  const up = useUpload((url) => onChange([...value, url]));
  const [link, setLink] = useState("");
  const swap = (i: number, j: number) => {
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <p className="flex items-center gap-1.5 text-sm font-medium">
        {label}
        <span className="text-xs font-normal text-muted">(optional)</span>
      </p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((url, i) => (
          <li key={url + i} className="group relative overflow-hidden rounded-md border border-ink/10 bg-surface-alt shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of any URL */}
            <img src={url} alt="" className="aspect-[4/3] w-full object-cover" />
            {i === 0 && <span className="absolute top-1.5 left-1.5 rounded bg-accent px-1.5 py-0.5 font-mono text-[0.55rem] font-bold tracking-wider text-white uppercase">Cover</span>}
            <span className="absolute inset-x-0 bottom-0 flex justify-between bg-black/55 p-1 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
              <span className="flex">
                <button type="button" aria-label="Move earlier" disabled={i === 0} onClick={() => swap(i, i - 1)} className="grid size-7 place-items-center rounded text-white disabled:opacity-30">
                  <ArrowLeft className="size-3.5" />
                </button>
                <button type="button" aria-label="Move later" disabled={i === value.length - 1} onClick={() => swap(i, i + 1)} className="grid size-7 place-items-center rounded text-white disabled:opacity-30">
                  <ArrowRight className="size-3.5" />
                </button>
              </span>
              <button type="button" aria-label="Remove picture" onClick={() => onChange(value.filter((_, j) => j !== i))} className="grid size-7 place-items-center rounded text-white hover:bg-red-600">
                <X className="size-3.5" />
              </button>
            </span>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={up.pick}
            disabled={up.uploading}
            className="grid aspect-[4/3] w-full place-items-center rounded-md border-2 border-dashed border-ink/20 text-xs text-muted transition-colors hover:border-accent hover:text-accent"
          >
            <span className="flex flex-col items-center gap-1">
              {up.uploading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
              {up.uploading ? "Uploading…" : "Add a picture"}
            </span>
          </button>
        </li>
      </ul>
      <div className="flex gap-2">
        <input
          type="url"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="…or paste a picture link: https://…"
          aria-label="Picture link"
          className={cn(inputBase, "h-9 flex-1 text-xs")}
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!/^https?:\/\//.test(link.trim())}
          onClick={() => {
            onChange([...value, link.trim()]);
            setLink("");
          }}
        >
          Add link
        </Button>
      </div>
      <p className="text-xs leading-relaxed text-muted">{hint ?? "The first picture is the cover. Use the arrows to change the order."}</p>
      {up.error && <p className="text-xs text-red-600 dark:text-red-400">{up.error}</p>}
      {up.fileInput}
    </div>
  );
}
