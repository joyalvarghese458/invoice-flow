"use client";
import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LoadingButton } from "@/components/shared/loading-button";
import { FormError } from "@/components/shared/form-error";
import { FormField } from "@/features/settings/components/form-field";
import { createCustomer, updateCustomer } from "../actions";
import { customerSchema, type CustomerInput } from "../schemas";
import type { Customer } from "../types";

const empty = { name: "", companyName: "", email: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", postalCode: "", country: "", taxRegistrationNumber: "", notes: "" };
const defaults = (customer?: Customer): CustomerInput => customer ? { name: customer.name, companyName: customer.companyName ?? "", email: customer.email ?? "", phone: customer.phone ?? "", addressLine1: customer.addressLine1 ?? "", addressLine2: customer.addressLine2 ?? "", city: customer.city ?? "", state: customer.state ?? "", postalCode: customer.postalCode ?? "", country: customer.country ?? "", taxRegistrationNumber: customer.taxRegistrationNumber ?? "", notes: customer.notes ?? "" } : empty;
export function CustomerForm({ customer }: { customer?: Customer }) {
  const router = useRouter(); const form = useForm<CustomerInput>({ resolver: zodResolver(customerSchema), defaultValues: defaults(customer) });
  const { register, handleSubmit, setError, formState: { errors, isDirty, isSubmitting } } = form;
  useEffect(() => { const warn = (event: BeforeUnloadEvent) => { if (isDirty) event.preventDefault(); }; window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn); }, [isDirty]);
  async function submit(values: CustomerInput) { const result = customer ? await updateCustomer(customer.id, values) : await createCustomer(values); if (!result.success) { Object.entries(result.fieldErrors ?? {}).forEach(([name, messages]) => setError(name as keyof CustomerInput, { message: messages[0] })); setError("root", { message: result.message }); toast.error(result.message); return; } toast.success(customer ? "Customer updated" : "Customer created"); router.push(`/customers/${result.customerId}`); router.refresh(); }
  const input = (name: keyof CustomerInput) => ({ ...register(name), id: name, "aria-invalid": Boolean(errors[name]), "aria-describedby": errors[name] ? `${name}-error` : undefined });
  return <form onSubmit={handleSubmit(submit)} className="space-y-6"><div className="sticky top-3 z-20 flex items-center justify-between gap-4 rounded-xl border bg-background/95 p-3 shadow-sm backdrop-blur"><p className="text-sm text-muted-foreground">{isDirty ? "You have unsaved changes" : customer ? "No unsaved changes" : "Enter the customer’s billing details"}</p><div className="flex gap-2"><Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button><LoadingButton type="submit" loading={isSubmitting} loadingText="Saving…" disabled={customer ? !isDirty : false}><Save />{customer ? "Save changes" : "Create customer"}</LoadingButton></div></div>{errors.root?.message && <FormError message={errors.root.message} />}
    <div className="grid gap-6 lg:grid-cols-2"><div className="space-y-6"><Section title="Basic information" description="How this customer is identified."><FormField id="name" label="Customer name" error={errors.name?.message}><Input autoFocus {...input("name")} /></FormField><FormField id="companyName" label="Company name" error={errors.companyName?.message}><Input {...input("companyName")} /></FormField></Section><Section title="Contact information"><div className="grid gap-5 sm:grid-cols-2"><FormField id="email" label="Email" error={errors.email?.message}><Input type="email" {...input("email")} /></FormField><FormField id="phone" label="Phone" error={errors.phone?.message}><Input type="tel" {...input("phone")} /></FormField></div></Section><Section title="Tax information"><FormField id="taxRegistrationNumber" label="Tax registration number" error={errors.taxRegistrationNumber?.message}><Input {...input("taxRegistrationNumber")} /></FormField></Section></div>
    <div className="space-y-6"><Section title="Billing address"><div className="space-y-5"><FormField id="addressLine1" label="Address line 1" error={errors.addressLine1?.message}><Input {...input("addressLine1")} /></FormField><FormField id="addressLine2" label="Address line 2" error={errors.addressLine2?.message}><Input {...input("addressLine2")} /></FormField><div className="grid gap-5 sm:grid-cols-2"><FormField id="city" label="City" error={errors.city?.message}><Input {...input("city")} /></FormField><FormField id="state" label="State / region" error={errors.state?.message}><Input {...input("state")} /></FormField><FormField id="postalCode" label="Postal code" error={errors.postalCode?.message}><Input {...input("postalCode")} /></FormField><FormField id="country" label="Country" error={errors.country?.message}><Input {...input("country")} /></FormField></div></div></Section><Section title="Notes" description="Internal notes about this customer."><FormField id="notes" label="Notes" error={errors.notes?.message}><Textarea rows={6} {...input("notes")} /></FormField></Section></div></div></form>;
}
function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) { return <Card><CardHeader><CardTitle>{title}</CardTitle>{description && <CardDescription>{description}</CardDescription>}</CardHeader><CardContent className="space-y-5">{children}</CardContent></Card>; }
