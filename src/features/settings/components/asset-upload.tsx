"use client";
import { useRef, useState, useTransition } from "react";
import { ImagePlus, LoaderCircle, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { removeAsset, uploadAsset } from "../actions";
import type { AssetKind } from "../types";

export function AssetUpload({ kind, initialUrl, onUrlChange }: { kind: AssetKind; initialUrl: string | null; onUrlChange?: (url: string | null) => void }) {
  const [url, setUrl] = useState(initialUrl); const [pending, startTransition] = useTransition(); const inputRef = useRef<HTMLInputElement>(null);
  const label = kind === "logo" ? "Company logo" : "Signature image";
  function updateUrl(next: string | null) { setUrl(next); onUrlChange?.(next); }
  function choose(file?: File) {
    if (!file) return;
    startTransition(async () => { const form = new FormData(); form.set("file", file); const result = await uploadAsset(kind, form); if (result.success) { updateUrl(result.url ?? null); toast.success(`${label} uploaded`); } else toast.error(result.message); if (inputRef.current) inputRef.current.value = ""; });
  }
  function remove() { startTransition(async () => { const result = await removeAsset(kind); if (result.success) { updateUrl(null); toast.success(`${label} removed`); } else toast.error(result.message); }); }
  return <div className="space-y-2"><Label htmlFor={`${kind}-file`}>{label}</Label><div className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/20 p-4 text-center">
    {/* eslint-disable-next-line @next/next/no-img-element -- signed private URLs have dynamic hosts */}
    {url ? <img src={url} alt={`${label} preview`} width={kind === "logo" ? 224 : 208} height={kind === "logo" ? 96 : 80} loading="lazy" decoding="async" className={kind === "logo" ? "max-h-24 max-w-56 object-contain" : "max-h-20 max-w-52 object-contain"} /> : <span className="rounded-xl bg-muted p-3"><ImagePlus className="size-6 text-muted-foreground" aria-hidden="true" /></span>}
    <input ref={inputRef} id={`${kind}-file`} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => choose(event.target.files?.[0])} disabled={pending} />
    <div className="flex flex-wrap justify-center gap-2"><Button type="button" variant="outline" size="sm" disabled={pending} onClick={() => inputRef.current?.click()}>{pending ? <LoaderCircle className="animate-spin" /> : <Upload />}{url ? "Replace" : "Upload"}</Button>{url && <Button type="button" variant="ghost" size="sm" disabled={pending} onClick={remove}><Trash2 />Remove</Button>}</div>
    <p className="text-xs text-muted-foreground">PNG, JPEG, or WebP. Maximum 5 MB.</p>
  </div></div>;
}
