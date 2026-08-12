import * as React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function SearchInput({ className, ...props }: React.ComponentProps<typeof Input>) {
  return <div className="relative w-full" data-slot="search-input">
    <Search className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
    <Input type="search" className={cn("!pl-10", className)} {...props} />
  </div>;
}
