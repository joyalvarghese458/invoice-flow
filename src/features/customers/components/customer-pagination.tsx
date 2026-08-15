"use client";

import { useRouter } from "next/navigation";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const PAGE_SIZES = [10, 20, 50, 100] as const;

function visiblePages(page: number, pageCount: number) {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, pageCount];
  if (page >= pageCount - 3) return [1, pageCount - 4, pageCount - 3, pageCount - 2, pageCount - 1, pageCount];
  return [1, page - 1, page, page + 1, pageCount];
}

export function CustomerPagination({ page, pageCount, pageSize, q, status }: { page: number; pageCount: number; pageSize: number; q: string; status: string }) {
  const router = useRouter();
  const href = (target: number, size = pageSize) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status !== "active") params.set("status", status);
    if (target > 1) params.set("page", String(target));
    if (size !== 10) params.set("pageSize", String(size));
    const query = params.toString();
    return query ? `/customers?${query}` : "/customers";
  };
  const pages = visiblePages(page, pageCount);
  return <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
    <Pagination className="mx-0 w-auto"><PaginationContent>
      <PaginationItem><PaginationPrevious href={href(Math.max(1, page - 1))} text="" aria-disabled={page === 1} tabIndex={page === 1 ? -1 : undefined} className={page === 1 ? "pointer-events-none opacity-50" : undefined} /></PaginationItem>
      {pages.map((value, index) => <span key={value} className="contents">{index > 0 && value - pages[index - 1] > 1 && <PaginationItem><PaginationEllipsis /></PaginationItem>}<PaginationItem><PaginationLink href={href(value)} isActive={value === page}>{value}</PaginationLink></PaginationItem></span>)}
      <PaginationItem><PaginationNext href={href(Math.min(pageCount, page + 1))} text="" aria-disabled={page === pageCount} tabIndex={page === pageCount ? -1 : undefined} className={page === pageCount ? "pointer-events-none opacity-50" : undefined} /></PaginationItem>
    </PaginationContent></Pagination>
    <Select value={String(pageSize)} onValueChange={(value) => router.push(href(1, Number(value)))}>
      <SelectTrigger aria-label="Customers per page"><SelectValue /></SelectTrigger>
      <SelectContent>{PAGE_SIZES.map((size) => <SelectItem key={size} value={String(size)}>{size} / page</SelectItem>)}</SelectContent>
    </Select>
  </div>;
}
