import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
export default function ReportsLoading() { return <div className="space-y-6"><div className="space-y-2"><Skeleton className="h-9 w-36"/><Skeleton className="h-4 w-80"/></div><Skeleton className="h-24 w-full rounded-xl"/><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{Array.from({length:5},(_,i)=><Skeleton key={i} className="h-28 rounded-xl"/>)}</div><div className="overflow-hidden rounded-xl border"><TableSkeleton columns={11}/></div></div>; }
