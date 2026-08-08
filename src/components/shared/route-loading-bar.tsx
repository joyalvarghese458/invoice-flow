export function RouteLoadingBar() {
  return (
    <div className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-primary/15" aria-hidden="true">
      <div className="route-progress h-full w-full bg-primary shadow-[0_0_10px_var(--primary)]" />
    </div>
  );
}
