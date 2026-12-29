import { TODAY } from "@/lib/today";
import { StaffNameProvider } from "./staff-name";

// Shared by the list and detail pages, so the staff name stays filled in
// when you move between them.
export default function OpsLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-7xl p-6">
      <p className="mb-4 text-sm">PaperTrail · Today: {TODAY}</p>
      <StaffNameProvider>{children}</StaffNameProvider>
    </main>
  );
}
