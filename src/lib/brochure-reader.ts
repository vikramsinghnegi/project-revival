import type { PDFPageProxy } from "pdfjs-dist";
export type Visual = { page: number; file: File; full: boolean };
export type Scan = {
  pages: string[];
  images: Visual[];
  hash: string;
  warnings: string[];
};
export const dharkotHash =
  "fc9042704076e83859f270a76b12babceb3f1a9cd25515c594bff763443d154d";
export const aureliaHash =
  "b535ded8cd512c8f44369b17c0d226a5bc07356751546e48bf9984f4acc97e7c";

async function picture(
  canvas: HTMLCanvasElement,
  page: number,
  index: number,
  full: boolean,
) {
  const data = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.9),
  );
  if (!data) throw Error("Could not prepare the preview.");
  return {
    page,
    full,
    file: new File([data], `page-${page}-${full ? "sheet" : index}.jpg`, {
      type: "image/jpeg",
    }),
  };
}
async function embedded(
  p: PDFPageProxy,
  op: number,
  output: Visual[],
  seen: Set<string>,
) {
  const list = await p.getOperatorList();
  for (const [i, fn] of list.fnArray.entries()) {
    if (fn !== op || output.length >= 80) continue;
    const id = list.argsArray[i]?.[0];
    if (typeof id !== "string") continue;
    const source = id.startsWith("g_") ? p.commonObjs : p.objs;
    if (!source.has(id)) continue;
    const im = source.get(id);
    if (
      !im ||
      Math.min(im.width, im.height) < 200 ||
      im.width * im.height > 14000000
    )
      continue;
    const c = document.createElement("canvas");
    const scale = Math.min(1, 1800 / Math.max(im.width, im.height));
    c.width = Math.round(im.width * scale);
    c.height = Math.round(im.height * scale);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, c.width, c.height);
    if (im.bitmap) ctx.drawImage(im.bitmap, 0, 0, c.width, c.height);
    else {
      const size = im.width * im.height;
      const channels = im.data?.length / size;
      if (channels !== 3 && channels !== 4) continue;
      const raw = document.createElement("canvas");
      raw.width = im.width;
      raw.height = im.height;
      const g = raw.getContext("2d")!,
        pixels = g.createImageData(im.width, im.height);
      if (channels === 4) pixels.data.set(im.data);
      else
        for (let a = 0, b = 0; a < size; a++, b += 4) {
          pixels.data[b] = im.data[a * 3];
          pixels.data[b + 1] = im.data[a * 3 + 1];
          pixels.data[b + 2] = im.data[a * 3 + 2];
          pixels.data[b + 3] = 255;
        }
      g.putImageData(pixels, 0, 0);
      ctx.drawImage(raw, 0, 0, c.width, c.height);
      raw.width = 0;
    }
    const image = await picture(c, p.pageNumber, i, false);
    c.width = 0;
    const key = await digest(await image.file.arrayBuffer());
    if (!seen.has(key)) {
      seen.add(key);
      output.push(image);
    }
  }
}
async function digest(buffer: ArrayBuffer) {
  return Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", buffer)),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
}
export async function scanBrochure(
  file: File,
  progress: (s: string) => void,
  signal: AbortSignal,
): Promise<Scan> {
  if (!file.size || file.size > 50 * 1024 * 1024)
    throw Error("Choose a PDF up to 50 MB.");
  if (!globalThis.crypto?.subtle)
    throw Error("Open the admin on HTTPS or localhost.");
  const bytes = await file.arrayBuffer();
  if (!new TextDecoder().decode(bytes.slice(0, 1024)).includes("%PDF-"))
    throw Error("Please choose a PDF.");
  const hash = await digest(bytes);
  const [pdf, worker] = await Promise.all([
    import("pdfjs-dist/legacy/build/pdf.mjs"),
    import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url"),
  ]);
  pdf.GlobalWorkerOptions.workerSrc = worker.default;
  signal.throwIfAborted();
  const task = pdf.getDocument({
    data: new Uint8Array(bytes),
    useWasm: false,
    isOffscreenCanvasSupported: false,
    isImageDecoderSupported: false,
    maxImageSize: 14000000,
    enableXfa: false,
    useSystemFonts: true,
  });
  const stop = () => void task.destroy().catch(() => {});
  signal.addEventListener("abort", stop, { once: true });
  try {
    const doc = await task.promise;
    if (doc.numPages > 100)
      throw Error("Please split this brochure into PDFs of up to 100 pages.");
    const pages: string[] = [],
      images: Visual[] = [],
      warnings: string[] = [],
      seen = new Set<string>();
    for (let n = 1; n <= doc.numPages; n++) {
      signal.throwIfAborted();
      progress(`Reading page ${n} of ${doc.numPages}…`);
      const p = await doc.getPage(n);
      let text = "";
      try {
        const content = await p.getTextContent();
        for (const item of content.items)
          if ("str" in item) text += item.str + (item.hasEOL ? "\n" : " ");
      } catch {
        warnings.push("Could not read text on page " + n);
      }
      pages.push(
        text
          .replace(/[ \t]+/g, " ")
          .trim()
          .slice(0, 12000),
      );
      if (images.length < 80) {
        const c = document.createElement("canvas");
        try {
          await p.getOperatorList();
          const v = p.getViewport({ scale: 1 });
          const viewport = p.getViewport({
            scale: 1600 / Math.max(v.width, v.height),
          });
          c.width = Math.ceil(viewport.width);
          c.height = Math.ceil(viewport.height);
          await p.render({
            canvas: c,
            viewport,
            annotationMode: pdf.AnnotationMode.DISABLE,
          }).promise;
          const before = images.length;
          try {
            await embedded(p, pdf.OPS.paintImageXObject, images, seen);
          } catch {
            warnings.push("Review embedded images on page " + n);
          }
          if (
            images.length < 80 &&
            (before === images.length ||
              /floor plan|master plan|plot plan|villa design|site plan|layout plan/i.test(
                text,
              ))
          )
            images.push(await picture(c, n, 0, true));
        } catch {
          warnings.push("No preview for page " + n);
        } finally {
          c.width = 0;
        }
      }
      p.cleanup();
    }
    if (images.length >= 80) warnings.push("Preview limited to 80 visuals.");
    if (!pages.some(Boolean))
      warnings.push(
        "No selectable text. Use the page previews and enter details manually.",
      );
    return { hash, pages, images, warnings };
  } finally {
    signal.removeEventListener("abort", stop);
    if (!signal.aborted) await task.destroy();
  }
}
