import type { Metadata } from "next";
import { customerStatus } from "@/lib/customer-status";
import { STAGES } from "@/lib/stages";
import { card, pageTitle } from "../styles";
import { StatusForm } from "./status-form";

export const metadata: Metadata = {
  title: "Check your order",
  description: "See how your order is going",
};

// The sentence customers see at each of the five stages, in order. The form
// compares these with the server's reply to know which step to highlight, so
// the server does not have to send anything extra.
const stepDescriptions = STAGES.map(
  (stage) =>
    customerStatus({ service: "APOSTILLE", stage, stageSince: "2027-01-11" }).description,
);

export default function StatusPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-8 sm:py-16">
      <div className={`p-6 sm:p-8 ${card}`}>
        <h1 className={`mb-6 ${pageTitle}`}>Check your order</h1>
        <StatusForm stepDescriptions={stepDescriptions} />
      </div>
    </main>
  );
}
