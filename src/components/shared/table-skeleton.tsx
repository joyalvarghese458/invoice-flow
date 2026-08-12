import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function TableSkeleton({ columns = 6, rows = 10 }: { columns?: number; rows?: number }) {
  return <Table aria-label="Loading table data" aria-busy="true"><TableHeader><TableRow>{Array.from({ length: columns }, (_, index) => <TableHead key={index}><Skeleton className="h-3 w-16" /></TableHead>)}</TableRow></TableHeader><TableBody>{Array.from({ length: rows }, (_, row) => <TableRow key={row}>{Array.from({ length: columns }, (_, column) => <TableCell key={column}><Skeleton className={`h-4 ${column === 1 ? "w-32" : "w-20"}`} /></TableCell>)}</TableRow>)}</TableBody></Table>;
}
