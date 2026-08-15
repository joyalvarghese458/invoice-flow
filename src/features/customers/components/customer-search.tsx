import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function CustomerSearch({ q, status, pageSize }: { q: string; status: string; pageSize: number }) {
  return <form className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_180px_auto]" action="/customers">
    <input type="hidden" name="pageSize" value={pageSize} />
    <SearchInput name="q" defaultValue={q} placeholder="Search name, company, email, or phone" aria-label="Search customers" />
    <Select name="status" defaultValue={status}><SelectTrigger className="w-full" aria-label="Customer status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="archived">Archived</SelectItem><SelectItem value="all">All customers</SelectItem></SelectContent></Select>
    <Button type="submit">Search</Button>
  </form>;
}
