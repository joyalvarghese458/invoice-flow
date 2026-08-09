import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type CenteredLoaderProps = {
  label?: string;
  overlay?: boolean;
  className?: string;
};

export function CenteredLoader({
  label = "Loading…",
  overlay = false,
  className,
}: CenteredLoaderProps) {
  return (
    <div
      className={cn(
        "grid place-items-center",
        overlay
          ? "fixed inset-0 z-[100] bg-background/60 backdrop-blur-[2px]"
          : "min-h-[50vh] w-full",
        className,
      )}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="grid size-16 place-items-center rounded-full border bg-background shadow-lg">
        <LoaderCircle className="size-9 animate-spin text-primary" aria-hidden="true" />
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
