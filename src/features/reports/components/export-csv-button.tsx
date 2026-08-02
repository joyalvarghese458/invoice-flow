"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
export function ExportCsvButton({ href }: { href: string }) { const [loading, setLoading] = useState(false); return <Button variant="outline" asChild><a href={href} onClick={() => { setLoading(true); window.setTimeout(() => setLoading(false), 2500); }} aria-busy={loading}>{loading ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <Download />}{loading ? "Preparing…" : "Export CSV"}</a></Button>; }
