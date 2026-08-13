import { redirect } from "next/navigation";
import { LandingExperience } from "./landing-experience";
import { getOptionalAuthenticatedContext } from "@/features/settings/queries";

export default async function HomePage() {
  if (await getOptionalAuthenticatedContext()) redirect("/dashboard");

  return <LandingExperience />;
}
