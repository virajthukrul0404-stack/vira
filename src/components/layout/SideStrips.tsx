export function SideStrips() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 z-30 hidden w-7 border-r border-[var(--border-subtle)] diagonal-hatch-strip md:block lg:w-11"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 right-0 z-30 hidden w-7 border-l border-[var(--border-subtle)] diagonal-hatch-strip md:block lg:w-11"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 grain-overlay opacity-[0.028] dark:opacity-[0.035]"
      />
    </>
  );
}
