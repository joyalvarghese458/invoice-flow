import { redirect } from "next/navigation";
import { LandingExperience } from "./landing-experience";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");

  return <LandingExperience />;
}
