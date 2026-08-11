import { Card } from "@/components/ui/card";

export default function AccountLoading() {
  return <div className="space-y-7" role="status" aria-label="Loading account settings"><div className="space-y-2"><div className="h-8 w-48 animate-pulse rounded bg-muted" /><div className="h-4 w-80 max-w-full animate-pulse rounded bg-muted" /></div><div className="grid gap-6 lg:grid-cols-2"><Card className="h-72 animate-pulse bg-muted/40" /><Card className="h-72 animate-pulse bg-muted/40" /></div></div>;
}
