import Link from "next/link";
import { Button } from "@/components/ui/button";
import { reportSearchParams } from "../params";
import type { ReportParams } from "../types";
export function ReportPagination({ params, pageCount }: { params: ReportParams; pageCount: number }) { if (pageCount <= 1) return null; const href = (page: number) => `/reports?${reportSearchParams(params, { page })}`; return <nav aria-label="Report pages" className="flex items-center justify-between gap-4"><Button variant="outline" disabled={params.page <= 1} asChild={params.page > 1}>{params.page > 1 ? <Link href={href(params.page - 1)}>Previous</Link> : <span>Previous</span>}</Button><p className="text-sm text-muted-foreground">Page {Math.min(params.page, pageCount)} of {pageCount}</p><Button variant="outline" disabled={params.page >= pageCount} asChild={params.page < pageCount}>{params.page < pageCount ? <Link href={href(params.page + 1)}>Next</Link> : <span>Next</span>}</Button></nav>; }
