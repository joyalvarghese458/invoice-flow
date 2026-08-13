"use client";
import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, Eye, MoreHorizontal, Pencil, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { archiveCustomer, restoreCustomer } from "../actions";

export function CustomerActions({ id, archived }: { id: string; archived: boolean }) {
  const [pending, startTransition] = useTransition(); const router = useRouter();
  const mutate = () => startTransition(async () => { const result = archived ? await restoreCustomer(id) : await archiveCustomer(id); if (result.success) { toast.success(archived ? "Customer restored" : "Customer archived"); router.refresh(); } else toast.error(result.message); });
  const mutationItem = archived ? <DropdownMenuItem onSelect={(event) => { event.preventDefault(); mutate(); }} disabled={pending}><RotateCcw />Restore</DropdownMenuItem> : <ConfirmDialog trigger={<DropdownMenuItem onSelect={(event) => event.preventDefault()} disabled={pending} className="text-destructive focus:text-destructive"><Archive />Archive</DropdownMenuItem>} title="Archive customer?" description="This customer will be hidden from active customer lists and future invoice selection. Their data will not be deleted." confirmLabel="Archive customer" onConfirm={mutate} pending={pending} />;
  return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label="Customer actions"><MoreHorizontal /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem asChild><Link href={`/customers/${id}`} prefetch={false}><Eye />View</Link></DropdownMenuItem><DropdownMenuItem asChild><Link href={`/customers/${id}/edit`} prefetch={false}><Pencil />Edit</Link></DropdownMenuItem>{mutationItem}</DropdownMenuContent></DropdownMenu>;
}

export function CustomerArchiveButton({ id, archived }: { id: string; archived: boolean }) {
  const [pending, startTransition] = useTransition(); const router = useRouter();
  const mutate = () => startTransition(async () => { const result = archived ? await restoreCustomer(id) : await archiveCustomer(id); if (result.success) { toast.success(archived ? "Customer restored" : "Customer archived"); router.refresh(); } else toast.error(result.message); });
  if (archived) return <Button variant="outline" disabled={pending} onClick={mutate}><RotateCcw />{pending ? "Restoring…" : "Restore"}</Button>;
  return <ConfirmDialog trigger={<Button variant="outline" disabled={pending}><Archive />Archive</Button>} title="Archive customer?" description="This customer will be hidden from active customer lists and future invoice selection. Their data will not be deleted." confirmLabel="Archive customer" onConfirm={mutate} pending={pending} />;
}
