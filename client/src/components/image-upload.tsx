"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const allowed = ["image/jpeg", "image/png", "image/webp"];
const maxSize = 2 * 1024 * 1024;

type Props = {
  value?: string;
  onChange: (url: string) => void;
  // "wide" for category and waste photos, "avatar" for profile photos
  shape?: "wide" | "avatar";
};

export function ImageUpload({ value, onChange, shape = "wide" }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File) {
    if (!allowed.includes(file.type)) {
      toast.error("Only JPG, PNG or WebP images are allowed");
      return;
    }
    if (file.size > maxSize) {
      toast.error("Image must be 2 MB or smaller");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setUploading(true);
    try {
      const result = await api<{ url: string }>("/uploads", {
        method: "POST",
        body: formData,
      });
      onChange(result.url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const avatar = shape === "avatar";

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {value ? (
        <div
          className={cn(
            "relative overflow-hidden border",
            avatar ? "size-32 rounded-full" : "h-40 w-full rounded-md",
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Uploaded preview"
            className="h-full w-full object-cover object-top"
          />
          <Button
            type="button"
            size="icon"
            variant="secondary"
            className={cn("absolute size-7", avatar ? "bottom-1 right-1" : "right-2 top-2")}
            onClick={() => onChange("")}
            aria-label="Remove image"
          >
            <X className="size-4" />
          </Button>
        </div>
      ) : null}

      <Button
        type="button"
        variant="outline"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
      >
        {uploading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <ImagePlus className="size-4" />
        )}
        {uploading ? "Uploading..." : value ? "Change image" : "Upload image"}
      </Button>
    </div>
  );
}