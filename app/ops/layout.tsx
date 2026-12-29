import { Suspense } from "react";
import { TODAY } from "@/lib/today";
import { Navigation, NavigationLinks } from "./navigation";
import { StaffNameProvider } from "./staff-name";

// Shared by every staff page, so the header is always there and the staff name
// stays filled in when you move between pages.
export default function OpsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="bg-header text-header-text shadow-sm">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 sm:px-6">
          <span className="text-lg font-semibold tracking-tight">PaperTrail</span>
          <Suspense fallback={<NavigationLinks />}>
            <Navigation />
          </Suspense>
          <p className="text-sm sm:ml-auto">Today: {TODAY}</p>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
        <StaffNameProvider>{children}</StaffNameProvider>
      </main>
    </>
  );
}
