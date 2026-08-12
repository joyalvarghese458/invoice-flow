import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
export default function Loading() { return <div className="space-y-6"><div className="flex justify-between"><div className="space-y-2"><Skeleton className="h-9 w-40"/><Skeleton className="h-4 w-80"/></div><Skeleton className="h-9 w-32"/></div><Skeleton className="h-12 w-full"/><Skeleton className="h-44 w-full rounded-xl"/><div className="overflow-hidden rounded-xl border"><TableSkeleton columns={8}/></div></div>; }
