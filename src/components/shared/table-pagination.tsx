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

export function TablePagination({ pathname, search, page, pageCount, pageSize, pageKey = "page", pageSizeKey = "pageSize", scroll = true, ariaLabel = "Table pages" }: { pathname: string; search: string; page: number; pageCount: number; pageSize: number; pageKey?: string; pageSizeKey?: string; scroll?: boolean; ariaLabel?: string }) {
  const router = useRouter();
  const currentPage = Math.min(page, pageCount);
  const href = (target: number, size = pageSize) => {
    const params = new URLSearchParams(search);
    if (target > 1) params.set(pageKey, String(target)); else params.delete(pageKey);
    if (size !== 10) params.set(pageSizeKey, String(size)); else params.delete(pageSizeKey);
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };
  const pages = visiblePages(currentPage, pageCount);
  return <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
    <Pagination aria-label={ariaLabel} className="mx-0 w-auto"><PaginationContent>
      <PaginationItem><PaginationPrevious href={href(Math.max(1, currentPage - 1))} text="" aria-disabled={currentPage === 1} tabIndex={currentPage === 1 ? -1 : undefined} className={currentPage === 1 ? "pointer-events-none opacity-50" : undefined} /></PaginationItem>
      {pages.map((value, index) => <span key={value} className="contents">{index > 0 && value - pages[index - 1] > 1 && <PaginationItem><PaginationEllipsis /></PaginationItem>}<PaginationItem><PaginationLink href={href(value)} isActive={value === currentPage}>{value}</PaginationLink></PaginationItem></span>)}
      <PaginationItem><PaginationNext href={href(Math.min(pageCount, currentPage + 1))} text="" aria-disabled={currentPage === pageCount} tabIndex={currentPage === pageCount ? -1 : undefined} className={currentPage === pageCount ? "pointer-events-none opacity-50" : undefined} /></PaginationItem>
    </PaginationContent></Pagination>
    <Select value={String(pageSize)} onValueChange={(value) => router.push(href(1, Number(value)), { scroll })}>
      <SelectTrigger aria-label="Items per page"><SelectValue /></SelectTrigger>
      <SelectContent>{PAGE_SIZES.map((size) => <SelectItem key={size} value={String(size)}>{size} / page</SelectItem>)}</SelectContent>
    </Select>
  </div>;
}
