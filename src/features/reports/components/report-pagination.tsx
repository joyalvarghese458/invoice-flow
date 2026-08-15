import { TablePagination } from "@/components/shared/table-pagination";
import { reportSearchParams } from "../params";
import type { ReportParams } from "../types";
export function ReportPagination({ params, pageCount }: { params: ReportParams; pageCount: number }) { const search = reportSearchParams(params, { page: null }); return <TablePagination pathname="/reports" search={search.toString()} page={params.page} pageCount={pageCount} pageSize={params.pageSize} ariaLabel="Report pages" />; }
