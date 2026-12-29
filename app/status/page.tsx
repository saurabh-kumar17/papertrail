import type { Metadata } from "next";
import { StatusForm } from "./status-form";

export const metadata: Metadata = {
  title: "Check your order",
  description: "See how your order is going",
};

export default function StatusPage() {
  return (
    <main className="mx-auto w-full max-w-md p-6">
      <h1 className="mb-4 text-2xl font-semibold">Check your order</h1>
      <StatusForm />
    </main>
  );
}
