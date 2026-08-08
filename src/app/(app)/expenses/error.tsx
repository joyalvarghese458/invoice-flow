"use client";
import { Button } from "@/components/ui/button";
export default function Error({ reset }: { error: Error; reset: () => void }) { return <div role="alert" className="rounded-xl border p-6"><h2 className="font-semibold">Expenses could not be loaded</h2><p className="mt-1 text-sm text-muted-foreground">Please try again.</p><Button className="mt-4" variant="outline" onClick={reset}>Try again</Button></div>; }
