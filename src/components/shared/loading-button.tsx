"use client";

import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CenteredLoader } from "@/components/shared/centered-loader";

export function LoadingButton({ loading, loadingText = "Please wait…", children, disabled, ...props }: React.ComponentProps<typeof Button> & { loading?: boolean; loadingText?: string }) {
  return <><Button disabled={loading || disabled} {...props}>{loading && <LoaderCircle className="animate-spin" aria-hidden="true" />}{loading ? loadingText : children}</Button>{loading && <CenteredLoader overlay label={loadingText} />}</>;
}
