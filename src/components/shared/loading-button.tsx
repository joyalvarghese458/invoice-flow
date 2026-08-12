"use client";

import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LoadingButton({ loading, loadingText = "Please wait…", children, disabled, ...props }: React.ComponentProps<typeof Button> & { loading?: boolean; loadingText?: string }) {
  return <Button disabled={loading || disabled} aria-busy={loading} {...props}>{loading && <LoaderCircle className="animate-spin" aria-hidden="true" />}{loading ? loadingText : children}</Button>;
}
