import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function CustomerSearch({ q, status }: { q: string; status: string }) { return <form className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_180px_auto]" action="/customers"><div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input name="q" defaultValue={q} className="pl-9" placeholder="Search name, company, email, or phone" aria-label="Search customers" /></div><Select name="status" defaultValue={status}><SelectTrigger className="w-full" aria-label="Customer status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="archived">Archived</SelectItem><SelectItem value="all">All customers</SelectItem></SelectContent></Select><Button type="submit">Search</Button></form>; }
