import { Card } from "@/components/ui/card";

export default function BusinessLoading() {
  return <div className="space-y-7" role="status" aria-label="Loading business settings"><div className="space-y-2"><div className="h-8 w-56 animate-pulse rounded bg-muted" /><div className="h-4 w-96 max-w-full animate-pulse rounded bg-muted" /></div><Card className="h-[36rem] animate-pulse bg-muted/40" /></div>;
}
