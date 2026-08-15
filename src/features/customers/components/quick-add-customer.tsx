"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LoadingButton } from "@/components/shared/loading-button";
import { FormField } from "@/features/settings/components/form-field";
import { createCustomer } from "../actions";
import { customerSchema, type CustomerInput } from "../schemas";
import type { CustomerOption } from "../types";

const emptyCustomer: CustomerInput = { name: "", companyName: "", email: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", postalCode: "", country: "", taxRegistrationNumber: "", notes: "" };

export function QuickAddCustomer({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (open: boolean) => void; onCreated: (customer: CustomerOption) => void }) {
  const form = useForm<CustomerInput>({ resolver: zodResolver(customerSchema), defaultValues: emptyCustomer });
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = form;
  async function submit(values: CustomerInput) {
    const result = await createCustomer(values);
    if (!result.success || !result.customerId) {
      if (!result.success) { Object.entries(result.fieldErrors ?? {}).forEach(([name, messages]) => setError(name as keyof CustomerInput, { message: messages[0] })); setError("root", { message: result.message }); toast.error(result.message); }
      return;
    }
    onCreated({ id: result.customerId, name: values.name.trim(), companyName: typeof values.companyName === "string" ? values.companyName.trim() || null : null, email: typeof values.email === "string" ? values.email.trim() || null : null });
    toast.success("Customer created and selected"); reset(emptyCustomer); onOpenChange(false);
  }
  const field = (name: keyof CustomerInput) => ({ ...register(name), id: `quick-${name}`, "aria-invalid": Boolean(errors[name]) });
  return <Dialog open={open} onOpenChange={(next) => { onOpenChange(next); if (!next && !isSubmitting) reset(emptyCustomer); }}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>Quick add customer</DialogTitle><DialogDescription>Create a customer and select them for this invoice.</DialogDescription></DialogHeader>
    <form id="quick-add-customer-form" onSubmit={(event) => { event.stopPropagation(); void handleSubmit(submit)(event); }} className="grid gap-4 sm:grid-cols-2">
      {errors.root?.message && <p className="text-sm text-destructive sm:col-span-2" role="alert">{errors.root.message}</p>}
      <FormField id="quick-name" label="Customer name" error={errors.name?.message}><Input autoFocus {...field("name")} /></FormField><FormField id="quick-companyName" label="Company name" error={errors.companyName?.message}><Input {...field("companyName")} /></FormField>
      <FormField id="quick-email" label="Email" error={errors.email?.message}><Input type="email" {...field("email")} /></FormField><FormField id="quick-phone" label="Phone" error={errors.phone?.message}><Input type="tel" {...field("phone")} /></FormField>
      <FormField id="quick-addressLine1" label="Address line 1" error={errors.addressLine1?.message}><Input {...field("addressLine1")} /></FormField><FormField id="quick-addressLine2" label="Address line 2" error={errors.addressLine2?.message}><Input {...field("addressLine2")} /></FormField>
      <FormField id="quick-city" label="City" error={errors.city?.message}><Input {...field("city")} /></FormField><FormField id="quick-state" label="State / region" error={errors.state?.message}><Input {...field("state")} /></FormField>
      <FormField id="quick-postalCode" label="Postal code" error={errors.postalCode?.message}><Input {...field("postalCode")} /></FormField><FormField id="quick-country" label="Country" error={errors.country?.message}><Input {...field("country")} /></FormField>
      <div className="sm:col-span-2"><FormField id="quick-taxRegistrationNumber" label="Tax registration number" error={errors.taxRegistrationNumber?.message}><Input {...field("taxRegistrationNumber")} /></FormField></div>
    </form><DialogFooter><Button type="button" variant="outline" disabled={isSubmitting} onClick={() => onOpenChange(false)}>Cancel</Button><LoadingButton type="submit" form="quick-add-customer-form" loading={isSubmitting} loadingText="Creating…"><Save />Create customer</LoadingButton></DialogFooter>
  </DialogContent></Dialog>;
}
