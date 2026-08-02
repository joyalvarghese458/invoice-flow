"use client";

import { Laptop, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from "@/components/ui/dropdown-menu";

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  return <DropdownMenuSub>
    <DropdownMenuSubTrigger><Sun className="dark:hidden" /><Moon className="hidden dark:block" />Theme</DropdownMenuSubTrigger>
    <DropdownMenuSubContent>
      <DropdownMenuLabel>Appearance</DropdownMenuLabel><DropdownMenuSeparator />
      <DropdownMenuRadioGroup value={theme ?? "system"} onValueChange={setTheme} aria-label="Colour theme">
        <DropdownMenuRadioItem value="light"><Sun />Light</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="dark"><Moon />Dark</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="system"><Laptop />System</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuSubContent>
  </DropdownMenuSub>;
}
