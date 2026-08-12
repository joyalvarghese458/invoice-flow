"use client";

import * as React from "react";
import { format, isValid, parseISO } from "date-fns";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type DatePickerProps = {
  id?: string;
  name?: string;
  value?: unknown;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
};

export function DatePicker({ id, name, value, defaultValue = "", onValueChange, placeholder = "Pick a date", disabled, invalid, className }: DatePickerProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const controlledValue = typeof value === "string" ? value : undefined;
  const current = controlledValue ?? internalValue;
  const parsed = current ? parseISO(current) : undefined;
  const selected = parsed && isValid(parsed) ? parsed : undefined;
  const select = (date?: Date) => {
    if (!date) return;
    const next = format(date, "yyyy-MM-dd");
    if (controlledValue === undefined) setInternalValue(next);
    onValueChange?.(next);
    setOpen(false);
  };

  return <Popover open={open} onOpenChange={setOpen}>
    {name && <input type="hidden" name={name} value={current} />}
    <PopoverTrigger asChild><Button id={id} type="button" variant="outline" disabled={disabled} aria-invalid={invalid} className={cn("h-10 w-full justify-start bg-background px-3 text-left font-normal shadow-xs", !selected && "text-muted-foreground", className)}><CalendarDays />{selected ? format(selected, "dd MMM yyyy") : placeholder}</Button></PopoverTrigger>
    <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={selected} onSelect={select} defaultMonth={selected} captionLayout="dropdown" /></PopoverContent>
  </Popover>;
}
