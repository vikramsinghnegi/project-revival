import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { imageUrl } from "@/lib/image-url";
import { registerMedia, uploadMedia } from "@/lib/cms-admin";
import type { Media } from "@/lib/cms";

let pending = 0;
const listeners = new Set<() => void>();
function notifyPending(change: number) {
  pending += change;
  listeners.forEach((listener) => listener());
}
export function usePendingMediaUpload() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => pending > 0,
    () => false,
  );
}

// Keep the typed URL visible even when its preview fails; never silently clear saved content.
export function MediaImageField({
  label,
  value,
  onChange,
  media,
  folder = "Website images",
  onBusy,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  media: Media[];
  folder?: string;
  onBusy?: (busy: boolean) => void;
}) {
  const id = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const callback = useRef(onChange);
  callback.current = onChange;
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ url: string; loaded: boolean } | null>(null);
  const [local, setLocal] = useState<Media[]>([]);
  const [error, setError] = useState("");
  const src = imageUrl(value);
  const failed = !!src && result?.url === src && !result.loaded;
  const loaded = !!src && result?.url === src && result.loaded;
  const options = [...media, ...local.filter((m) => !media.some((x) => x.id === m.id))].filter(
    (m) => m.type.startsWith("image/"),
  );
  function change(next: string) {
    setError("");
    setResult(null);
    onChange(next);
  }
  async function upload(file: File | undefined) {
    if (!file || busy) return;
    setBusy(true);
    notifyPending(1);
    onBusy?.(true);
    setError("");
    try {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 50 * 1024 * 1024
      )
        throw new Error("Choose a JPG, PNG or WebP image up to 50 MB.");
      const objectUrl = URL.createObjectURL(file);
      try {
        const image = new Image();
        image.src = objectUrl;
        await image.decode();
        if (!image.naturalWidth || !image.naturalHeight) throw new Error("Invalid image file.");
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
      const item = await uploadMedia(file, folder);
      await registerMedia(item);
      if (mounted.current) {
        setLocal((old) => [...old, item]);
        setResult(null);
        callback.current(item.url);
      }
      toast.success("Image uploaded to media library. Save or publish the content to use it.");
    } catch (e) {
      if (mounted.current) setError(e instanceof Error ? e.message : "Upload failed. Try again.");
    } finally {
      if (mounted.current) setBusy(false);
      notifyPending(-1);
      onBusy?.(false);
    }
  }
  return (
    <div className="aa-image-field">
      <label className="aa-field" htmlFor={id}>
        <span>{label}</span>
        <input
          id={id}
          type="text"
          inputMode="url"
          value={value ?? ""}
          disabled={busy}
          placeholder="https://…/image.webp or site image path"
          aria-invalid={!!value.trim() && (!src || failed)}
          aria-describedby={id + "-status"}
          onChange={(e) => change(e.target.value)}
          onBlur={() => {
            if (src && src !== value) onChange(src);
          }}
        />
      </label>
      <div className="aa-image-tools">
        <button
          type="button"
          className="aa-button"
          disabled={busy}
          onClick={() => fileInput.current?.click()}
        >
          <Upload size={15} /> {busy ? "Uploading…" : "Upload image"}
        </button>
        <input
          ref={fileInput}
          type="file"
          hidden
          accept="image/jpeg,image/png,image/webp"
          aria-label={label + " upload"}
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            void upload(file);
          }}
        />
        <select
          aria-label={"Select " + label + " from library"}
          value=""
          disabled={busy}
          onChange={(e) => {
            if (e.target.value) change(e.target.value);
          }}
        >
          <option value="">Choose from media library</option>
          {options.map((m) => (
            <option key={m.id} value={m.url}>
              {m.name}
            </option>
          ))}
        </select>
        {value && (
          <button
            type="button"
            className="aa-button"
            aria-label={"Clear " + label}
            disabled={busy}
            onClick={() => change("")}
          >
            <X size={15} />
          </button>
        )}
      </div>
      {src && !failed ? (
        <img
          key={src}
          src={src}
          alt={label + " preview"}
          loading="lazy"
          decoding="async"
          className="aa-image-preview"
          onLoad={() => setResult({ url: src, loaded: true })}
          onError={() => setResult({ url: src, loaded: false })}
        />
      ) : (
        <div className="aa-image-empty">
          <ImagePlus size={20} /> {failed ? "Image unavailable" : "No image selected"}
        </div>
      )}
      <p
        id={id + "-status"}
        className={error || failed || (!!value.trim() && !src) ? "aa-image-error" : "aa-muted"}
        role="status"
      >
        {error ||
          (failed
            ? "This link did not load as an image. Use a direct public image URL or upload the file."
            : value.trim() && !src
              ? "Use a secure HTTPS URL or a site-relative image path."
              : loaded
                ? "Image preview ready."
                : busy
                  ? "Uploading to the cloud library…"
                  : src
                    ? "Checking image preview…"
                    : "Paste a direct image URL, upload a file, or choose an existing image.")}
      </p>
      {failed && (
        <button type="button" className="aa-button" onClick={() => setResult(null)}>
          Retry preview
        </button>
      )}
    </div>
  );
}
