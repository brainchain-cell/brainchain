import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { TaxHraCheckerClient } from "./checker-client";

export const metadata: Metadata = pageMetadata({
  title: "Tax Year 2026-27 Form 124 & 50% HRA Checker",
  description:
    "Private, browser-only New vs Old Tax Regime comparator, expanded 50% metro HRA city check (Bengaluru, Pune, Hyderabad, Ahmedabad), and Form 124 proof checklist.",
  path: "/tax-hra-form-124-checker",
});

export default function TaxHraForm124CheckerPage() {
  return (
    <main id="main" className="mx-auto max-w-[960px] px-5 py-12">
      <p
        className="text-xs uppercase tracking-widest"
        style={{ color: "var(--muted)" }}
      >
        Free browser-only tool · Zero data leaves your device
      </p>
      <h1
        className="mt-3 text-4xl sm:text-5xl"
        style={{ fontFamily: "var(--font-serif)", color: "var(--ink)" }}
      >
        Tax Year 2026-27 Form 124 &amp; 50% HRA Proof Checker
      </h1>
      <p
        className="mt-4 max-w-[690px] text-base leading-relaxed"
        style={{ color: "var(--muted)" }}
      >
        Compare New vs Old Regime quickly for the January-February 2027 employer
        proof window, check whether your city qualifies for 50% HRA exemption
        under the expanded metro list, and tick off your Form 124 submission
        documents.
      </p>
      <div
        className="mt-6 rounded-lg border px-4 py-3 text-sm"
        style={{
          background: "var(--mint)",
          borderColor: "var(--line)",
          color: "var(--forest-dark)",
        }}
      >
        <strong>Educational estimate only — not CA or tax advice.</strong> All
        calculations run strictly inside your browser; no salary or rent figures
        are transmitted to any server. Confirm final slabs, rebates, and
        transition rules against official Income Tax Department notifications
        and your employer&apos;s payroll portal.
      </div>
      <TaxHraCheckerClient />
    </main>
  );
}
