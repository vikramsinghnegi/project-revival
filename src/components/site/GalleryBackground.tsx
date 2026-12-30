import { galleryCover } from "@/lib/gallery-cover";

export function GalleryBackground({
  photos,
  preview,
}: {
  photos: Record<string, string>;
  preview?: "desktop" | "mobile";
}) {
  const { desktop, mobile, position, shade } = galleryCover(photos);
  if (!desktop) return null;
  const src = preview === "mobile" ? mobile : desktop;
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <picture className="block h-full w-full">
        {!preview && mobile !== desktop && <source media="(max-width: 767px)" srcSet={mobile} />}
        <img
          key={src}
          src={src}
          alt=""
          fetchPriority={preview ? "auto" : "high"}
          className="h-full w-full object-cover"
          style={{ objectPosition: position }}
          onError={(e) => {
            e.currentTarget.style.visibility = "hidden";
          }}
          onLoad={(e) => {
            e.currentTarget.style.visibility = "visible";
          }}
        />
      </picture>
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(4,24,18,.48), transparent), rgba(4,28,21," +
            shade / 100 +
            ")",
        }}
      />
    </div>
  );
}
