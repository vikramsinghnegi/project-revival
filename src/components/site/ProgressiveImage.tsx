import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";

type ImageState = "loading" | "loaded" | "error";

/** Keep native loading, dimensions and SSR image visibility; animate only successful lazy loads. */
export function ProgressiveImage({
  src,
  srcSet,
  onLoad,
  onError,
  ...props
}: ComponentPropsWithoutRef<"img">) {
  const ref = useRef<HTMLImageElement>(null);
  const key = JSON.stringify([src, srcSet]);
  const [result, setResult] = useState<{ key: string; state: ImageState }>({
    key,
    state: "loading",
  });
  const state = result.key === key ? result.state : "loading";
  useEffect(() => {
    const image = ref.current;
    if (image?.complete) {
      setResult({ key, state: image.naturalWidth ? "loaded" : "error" });
    }
  }, [key]);
  return (
    <img
      decoding="async"
      {...props}
      ref={ref}
      src={src}
      srcSet={srcSet}
      data-image-state={state}
      data-image-reveal={
        props.fetchPriority !== "high" && props.loading === "lazy" ? "true" : undefined
      }
      onLoad={(event) => {
        setResult({ key, state: "loaded" });
        onLoad?.(event);
      }}
      onError={(event) => {
        setResult({ key, state: "error" });
        onError?.(event);
      }}
    />
  );
}
