"use client";
import { LoaderCircle } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export function ConfirmDialog({ trigger, title, description, confirmLabel = "Confirm", onConfirm, pending = false }: { trigger: React.ReactNode; title: string; description: string; confirmLabel?: string; onConfirm?: () => void; pending?: boolean }) {
  const destructive = /delete|cancel|remove/i.test(confirmLabel);
  return <AlertDialog><AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{title}</AlertDialogTitle><AlertDialogDescription>{description}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel><AlertDialogAction className={destructive ? "bg-destructive text-white hover:bg-destructive/90" : undefined} disabled={pending} aria-busy={pending} onClick={onConfirm}>{pending && <LoaderCircle className="animate-spin" />}{pending ? `${confirmLabel}…` : confirmLabel}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>;
}
