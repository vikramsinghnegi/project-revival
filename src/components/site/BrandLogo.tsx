import { useState } from "react";

export function logoHeight(value: unknown, fallback: number, min: number, max: number) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(min, Math.min(max, value))
    : fallback;
}

export function BrandLogo({
  src,
  fallback,
  alt,
  height,
  maxWidth,
  lazy = false,
}: {
  src: string;
  fallback: string;
  alt: string;
  height: number;
  maxWidth: number;
  lazy?: boolean;
}) {
  const [failed, setFailed] = useState("");
  const [fallbackFailed, setFallbackFailed] = useState("");
  const current = failed === src ? fallback : src;
  if (fallbackFailed === current) {
    return alt ? <span className="font-serif text-xl">{alt}</span> : null;
  }
  return (
    <img
      src={current}
      alt={alt}
      loading={lazy ? "lazy" : "eager"}
      decoding="async"
      className="block min-w-0 object-contain"
      style={{
        height,
        width: "auto",
        maxWidth: `min(100%, ${maxWidth}px)`,
        objectFit: "contain",
      }}
      onError={() => {
        if (current === fallback) setFallbackFailed(current);
        else setFailed(src);
      }}
    />
  );
}
