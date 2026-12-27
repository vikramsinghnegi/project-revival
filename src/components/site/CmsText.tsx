import { useCopy } from "@/hooks/use-cms";
export function CmsText({ id, fallback }: { id: string; fallback: string }) {
  const copy = useCopy();
  return <>{copy(id, fallback)}</>;
}
