import { CircleAlert } from "lucide-react";

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm text-destructive"><CircleAlert className="size-4" aria-hidden="true" />{message}</p>;
}
