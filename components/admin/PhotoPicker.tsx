"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";

export interface Photo {
  url: string;
  alt: string;
}

interface PhotoPickerProps {
  library: Photo[];
  photos: Photo[];
  onChange: (photos: Photo[]) => void;
  max: number;
  error?: string;
}

const ICON_BUTTON =
  "flex h-8 w-8 items-center justify-center border border-control disabled:opacity-40";

export function PhotoPicker({ library, photos, onChange, max, error }: PhotoPickerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const add = (photo: Photo) =>
    onChange(max === 1 ? [photo] : [...photos.filter((p) => p.url !== photo.url), photo]);

  function move(from: number, to: number) {
    const next = [...photos];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  }

  async function upload(file: File) {
    setUploading(true);
    setUploadError("");
    try {
      const res = await fetch("/api/admin/uploads", { method: "POST", body: file });
      const data = await res.json();
      if (res.ok) add({ url: data.url, alt: "" });
      else setUploadError(data.error);
    } catch {
      setUploadError("The upload didn't finish. Please try again.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  const full = max > 1 && photos.length >= max;

  return (
    <div>
      <ul className="space-y-4">
        {photos.map((photo, i) => (
          <li key={photo.url} className="flex flex-col gap-4 border border-border p-3 sm:flex-row">
            <div className="relative h-28 w-28 shrink-0 bg-surface">
              <Image src={photo.url} alt="" fill sizes="112px" className="object-cover" />
            </div>
            <div className="flex-1">
              <Field
                label={`Describe photo ${i + 1} for people who can't see it`}
                value={photo.alt}
                maxLength={200}
                onChange={(e) =>
                  onChange(photos.map((p, j) => (j === i ? { ...p, alt: e.target.value } : p)))
                }
              />
              <div className="mt-3 flex items-center gap-2">
                {max > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label={`Move photo ${i + 1} earlier`}
                      disabled={i === 0}
                      onClick={() => move(i, i - 1)}
                      className={ICON_BUTTON}
                    >
                      <ArrowLeft size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move photo ${i + 1} later`}
                      disabled={i === photos.length - 1}
                      onClick={() => move(i, i + 1)}
                      className={ICON_BUTTON}
                    >
                      <ArrowRight size={14} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() => onChange(photos.filter((_, j) => j !== i))}
                  className={ICON_BUTTON}
                >
                  <Trash2 size={14} />
                </button>
                {max > 1 && i === 0 && (
                  <span className="text-xs text-foreground-muted">Main photo</span>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap gap-3">
        <Button type="button" variant="secondary" disabled={full} onClick={() => dialog.current?.showModal()}>
          Choose from library
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={full || uploading}
          onClick={() => fileInput.current?.click()}
        >
          {uploading ? "Uploading…" : "Upload a photo"}
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Photo file"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])}
        />
      </div>
      {(error || uploadError) && (
        <p role="alert" className="mt-2 text-xs text-danger">
          {uploadError || error}
        </p>
      )}

      <dialog
        ref={dialog}
        aria-label="Photo library"
        className="m-auto max-h-[85vh] w-[min(56rem,92vw)] overflow-y-auto border border-border bg-background p-6 text-foreground backdrop:bg-charcoal/60"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl">Photo library</h2>
          <button type="button" aria-label="Close library" onClick={() => dialog.current?.close()}>
            <X size={20} />
          </button>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {library.map((photo) => (
            <li key={photo.url}>
              <button
                type="button"
                onClick={() => {
                  add(photo);
                  dialog.current?.close();
                }}
                className="group block w-full text-left"
              >
                <span className="relative block aspect-square bg-surface">
                  <Image src={photo.url} alt="" fill sizes="220px" className="object-cover" />
                </span>
                <span className="mt-1 block text-xs text-foreground-muted group-hover:text-foreground">
                  {photo.alt}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </dialog>
    </div>
  );
}
