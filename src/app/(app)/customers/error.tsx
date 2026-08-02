"use client";
import { Button } from "@/components/ui/button";
export default function CustomersError({ unstable_retry }: { error: Error; unstable_retry: () => void }) { return <div className="rounded-xl border p-8 text-center"><h2 className="text-lg font-semibold">Customers could not be loaded</h2><p className="mt-2 text-sm text-muted-foreground">Please try again. Your customer data has not been changed.</p><Button className="mt-4" onClick={unstable_retry}>Try again</Button></div>; }
