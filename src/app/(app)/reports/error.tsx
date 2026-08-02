"use client";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
export default function ReportsError({ unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) { return <div className="flex min-h-[55vh] flex-col items-center justify-center text-center" role="alert"><CircleAlert className="mb-4 size-8 text-destructive"/><h1 className="text-xl font-semibold">Reports could not be loaded</h1><p className="mt-2 text-sm text-muted-foreground">Try again. Your report filters are preserved in the address bar.</p><Button className="mt-5" onClick={unstable_retry}>Try again</Button></div>; }
