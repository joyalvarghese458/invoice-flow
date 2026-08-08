import type { ReactNode } from "react";

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><h1 className="wrap-break-word text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>{description && <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p>}</div>{action && <div className="w-full shrink-0 [&>*]:w-full [&_a]:flex-1 sm:w-auto sm:[&>*]:w-auto sm:[&_a]:flex-none">{action}</div>}</div>;
}
