import { Badge } from "@/components/ui/badge";
export function CustomerStatusBadge({ archived }: { archived: boolean }) { return <Badge variant={archived ? "secondary" : "default"} className={archived ? "text-muted-foreground" : "bg-emerald-600 hover:bg-emerald-600"}>{archived ? "Archived" : "Active"}</Badge>; }
