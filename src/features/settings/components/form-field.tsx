import { Label } from "@/components/ui/label";
import { FormError } from "@/components/shared/form-error";

export function FormField({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}<div id={`${id}-error`}><FormError message={error} /></div></div>;
}
