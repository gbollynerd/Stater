"use client";

import { useRef, useState } from "react";
import { IconImage } from "@/components/icons";

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Circular avatar with a camera badge. Reads the chosen image, downscales it to
 * a 256px square JPEG data URL, and submits it via a hidden field so it saves
 * with the surrounding profile form. (Real apps upload to object storage.)
 */
export function AvatarUpload({ name, current }: { name: string; current?: string }) {
  const [preview, setPreview] = useState<string>(current ?? "");
  const [value, setValue] = useState<string>(current ?? "");
  const fileRef = useRef<HTMLInputElement>(null);

  const onPick = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        // cover-crop to square
        const min = Math.min(img.width, img.height);
        const sx = (img.width - min) / 2;
        const sy = (img.height - min) / 2;
        ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        setPreview(dataUrl);
        setValue(dataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col items-center">
      <input type="hidden" name="profileImageUrl" value={value} />
      <div className="relative">
        <div className="h-28 w-28 overflow-hidden rounded-full border-4 border-white bg-brand-100 shadow-card">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-ink-soft">
              {initials(name || "S")}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-white shadow-pop"
          aria-label="Change photo"
        >
          <IconImage width={16} height={16} />
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onPick(f);
        }}
      />
      <button type="button" onClick={() => fileRef.current?.click()} className="mt-2 text-xs font-semibold text-ink-soft">
        Change photo
      </button>
    </div>
  );
}
