"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Save, Trash2, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { createTeamMember, deleteTeamMember, updateTeamMember } from "../actions";
import type { TeamMember } from "../types";

export function TeamMemberFilter({ members, defaultValue }: { members: TeamMember[]; defaultValue: string }) {
  const router = useRouter(); const [items, setItems] = useState(members); const [open, setOpen] = useState(false); const [editingId, setEditingId] = useState<string | null>(null); const [name, setName] = useState(""); const [error, setError] = useState(""); const [pending, startTransition] = useTransition();
  const beginAdd = () => { setEditingId(null); setName(""); setError(""); setOpen(true); };
  const beginEdit = (member: TeamMember) => { setEditingId(member.id); setName(member.name); setError(""); };
  const save = () => startTransition(async () => { const result = editingId ? await updateTeamMember(editingId, { name }) : await createTeamMember({ name }); if (!result.success) { setError(result.fieldErrors?.name?.[0] ?? result.message); return; } setItems((current) => editingId ? current.map((item) => item.id === result.teamMember.id ? result.teamMember : item).sort((a, b) => a.name.localeCompare(b.name)) : [...current, result.teamMember].sort((a, b) => a.name.localeCompare(b.name))); toast.success(editingId ? "Team member updated" : "Team member added"); setEditingId(null); setName(""); setError(""); router.refresh(); });
  const remove = (member: TeamMember) => startTransition(async () => { const result = await deleteTeamMember(member.id); if (!result.success) { toast.error(result.message); return; } setItems((current) => current.filter((item) => item.id !== member.id)); toast.success(result.message); if (defaultValue === member.id) router.push("/expenses"); else router.refresh(); });
  return <div className="flex gap-2"><Select name="teamMember" defaultValue={defaultValue}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All team members</SelectItem>{items.map((member) => <SelectItem key={member.id} value={member.id}>{member.name}</SelectItem>)}</SelectContent></Select>
    <Popover open={open} onOpenChange={(next) => { setOpen(next); if (!next) { setEditingId(null); setName(""); setError(""); } }}><PopoverTrigger asChild><Button type="button" size="icon" className="shrink-0" aria-label="Add or manage team members" onClick={beginAdd}><Plus /></Button></PopoverTrigger><PopoverContent align="end" className="w-80"><div className="space-y-4"><div><p className="font-semibold">Team members</p><p className="text-xs text-muted-foreground">Quick add, rename, or delete users.</p></div><div className="flex gap-2"><div className="flex-1"><Input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder={editingId ? "Update name" : "New member name"} aria-label="Team member name" aria-invalid={Boolean(error)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); save(); } }} />{error && <p className="mt-1 text-xs text-destructive">{error}</p>}</div><Button type="button" size="icon" disabled={pending} onClick={save} aria-label={editingId ? "Save team member" : "Add team member"}>{editingId ? <Save /> : <Plus />}</Button></div>
      <div className="max-h-56 space-y-1 overflow-y-auto">{items.length ? items.map((member) => <div key={member.id} className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted"><Users className="size-4 text-muted-foreground" /><span className="min-w-0 flex-1 truncate text-sm">{member.name}</span><Button type="button" variant="ghost" size="icon-sm" onClick={() => beginEdit(member)} aria-label={`Edit ${member.name}`}><Pencil /></Button><ConfirmDialog trigger={<Button type="button" variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" disabled={pending} aria-label={`Delete ${member.name}`}><Trash2 /></Button>} title={`Delete ${member.name}?`} description="This permanently removes the team member. Members linked to expenses cannot be deleted." confirmLabel="Delete member" onConfirm={() => remove(member)} pending={pending} /></div>) : <p className="py-3 text-center text-sm text-muted-foreground">No team members yet.</p>}</div>
    </div></PopoverContent></Popover></div>;
}
