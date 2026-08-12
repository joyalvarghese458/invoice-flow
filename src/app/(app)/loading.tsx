import { CenteredLoader } from "@/components/shared/centered-loader";
import { RouteLoadingBar } from "@/components/shared/route-loading-bar";

export default function AppLoading() {
  return <><RouteLoadingBar /><CenteredLoader label="Loading page…" /></>;
}
