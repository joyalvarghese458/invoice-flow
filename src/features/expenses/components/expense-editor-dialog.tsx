"use client";

import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";

export function ExpenseEditorDialog({ open, onClose, title, description, children }: { open: boolean; onClose: () => void; title: string; description: string; children: ReactNode }) {
  const mobile = useIsMobile();
  const onOpenChange = (value: boolean) => { if (!value) onClose(); };
  if (mobile) return <Sheet open={open} onOpenChange={onOpenChange}><SheetContent side="bottom" className="h-[100dvh] overflow-y-auto rounded-none bg-muted/20"><SheetHeader className="border-b bg-background pb-4"><SheetTitle>{title}</SheetTitle><SheetDescription>{description}</SheetDescription></SheetHeader><div className="px-4 pb-6 pt-5">{children}</div></SheetContent></Sheet>;
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[90dvh] gap-0 overflow-y-auto p-0 sm:max-w-2xl"><DialogHeader className="border-b bg-muted/20 px-6 py-5"><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader><div className="px-6 py-5">{children}</div></DialogContent></Dialog>;
}
