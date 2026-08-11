"use client";
import { useEffect } from "react";
import dynamic from "next/dynamic";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { LoadingButton } from "@/components/shared/loading-button";
import { updateInvoiceSettings } from "../actions";
import { invoiceSettingsSchema, type InvoiceSettingsInput } from "../schemas";
import type { BusinessProfile, InvoiceSettings } from "../types";
import { FormField } from "./form-field";
import { currencyOptions } from "@/lib/currencies";

const InvoicePreview = dynamic(() => import("./invoice-preview").then((module) => module.InvoicePreview), { loading: () => <div className="aspect-[3/4] animate-pulse rounded-lg bg-muted" aria-label="Loading invoice preview" /> });

export function InvoiceSettingsForm({ business, settings }: { business: BusinessProfile; settings: InvoiceSettings }) {
  const form = useForm<InvoiceSettingsInput>({ resolver: zodResolver(invoiceSettingsSchema), defaultValues: settings }); const { register, control, handleSubmit, reset, setError, formState: { errors, isDirty, isSubmitting } } = form; const watched = useWatch({ control }) as InvoiceSettings;
  useEffect(() => { const warn = (event: BeforeUnloadEvent) => { if (isDirty) event.preventDefault(); }; window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn); }, [isDirty]);
  async function submit(values: InvoiceSettingsInput) { const result = await updateInvoiceSettings(values); if (result.success) { reset(values); toast.success("Invoice template saved"); return; } Object.entries(result.fieldErrors ?? {}).forEach(([name, messages]) => setError(name as keyof InvoiceSettingsInput, { message: messages[0] })); toast.error(result.message); }
  return <form onSubmit={handleSubmit(submit)} className="space-y-6"><div className="sticky top-3 z-20 flex items-center justify-between gap-4 rounded-xl border bg-background/95 p-3 shadow-sm backdrop-blur"><p className="text-sm text-muted-foreground">{isDirty ? "You have unsaved changes" : "All changes saved"}</p><LoadingButton type="submit" loading={isSubmitting} disabled={!isDirty} loadingText="Saving…"><Save />Save template</LoadingButton></div><div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(380px,.85fr)]"><Card><CardHeader><CardTitle>Template settings</CardTitle><CardDescription>These defaults apply to newly created invoices.</CardDescription></CardHeader><CardContent className="grid gap-5 sm:grid-cols-2">
    <SelectField name="templateStyle" label="Template style" control={control} values={[{v:"modern",l:"Modern"},{v:"classic",l:"Classic"},{v:"minimal",l:"Minimal"}]} error={errors.templateStyle?.message} />
    <FormField id="primaryColor" label="Primary color" error={errors.primaryColor?.message}><div className="flex gap-2"><Controller name="primaryColor" control={control} render={({ field }) => <Input aria-label="Primary color picker" type="color" className="w-14 p-1" {...field} />} /><Input aria-invalid={Boolean(errors.primaryColor)} {...register("primaryColor")} /></div></FormField>
    <FormField id="invoicePrefix" label="Invoice prefix" error={errors.invoicePrefix?.message}><Input id="invoicePrefix" aria-invalid={Boolean(errors.invoicePrefix)} {...register("invoicePrefix")} /></FormField><FormField id="nextInvoiceNumber" label="Next invoice number" error={errors.nextInvoiceNumber?.message}><Input id="nextInvoiceNumber" type="number" min={1} aria-invalid={Boolean(errors.nextInvoiceNumber)} {...register("nextInvoiceNumber")} /></FormField>
    <FormField id="currency" label="Currency" error={errors.currency?.message}><select id="currency" className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" aria-invalid={Boolean(errors.currency)} {...register("currency")}>{currencyOptions(settings.currency).map(({ code, name }) => <option key={code} value={code}>{code} — {name}</option>)}</select></FormField>
    <SelectField name="dateFormat" label="Date format" control={control} values={[{v:"dd MMM yyyy",l:"02 Aug 2026"},{v:"MM/dd/yyyy",l:"08/02/2026"},{v:"yyyy-MM-dd",l:"2026-08-02"}]} error={errors.dateFormat?.message} />
    <FormField id="taxLabel" label="Tax label" error={errors.taxLabel?.message}><Input id="taxLabel" aria-invalid={Boolean(errors.taxLabel)} {...register("taxLabel")} /></FormField><SelectField name="logoPosition" label="Logo position" control={control} values={[{v:"left",l:"Left"},{v:"center",l:"Center"},{v:"right",l:"Right"}]} error={errors.logoPosition?.message} />
    <Toggle name="showSignature" label="Show signature" control={control} /><Toggle name="showBankDetails" label="Show bank details" control={control} />
  </CardContent></Card><Card className="h-fit xl:sticky xl:top-24"><CardHeader><CardTitle>Live preview</CardTitle><CardDescription>Updates immediately as settings change.</CardDescription></CardHeader><CardContent><InvoicePreview business={business} settings={{ ...settings, ...watched }} /></CardContent></Card></div></form>;
}

type SelectName = "templateStyle" | "dateFormat" | "logoPosition";
function SelectField({ name, label, control, values, error }: { name: SelectName; label: string; control: ReturnType<typeof useForm<InvoiceSettingsInput>>["control"]; values: {v:string;l:string}[]; error?: string }) { return <FormField id={name} label={label} error={error}><Controller name={name} control={control} render={({ field }) => <Select value={field.value as string} onValueChange={field.onChange}><SelectTrigger id={name} className="w-full" aria-invalid={Boolean(error)}><SelectValue /></SelectTrigger><SelectContent>{values.map(({v,l}) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent></Select>} /></FormField>; }
function Toggle({ name, label, control }: { name: "showSignature" | "showBankDetails"; label: string; control: ReturnType<typeof useForm<InvoiceSettingsInput>>["control"] }) { return <div className="flex items-center justify-between rounded-lg border p-3"><Label htmlFor={name}>{label}</Label><Controller name={name} control={control} render={({ field }) => <Switch id={name} checked={field.value} onCheckedChange={field.onChange} />} /></div>; }
