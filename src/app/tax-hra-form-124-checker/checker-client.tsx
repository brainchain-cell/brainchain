"use client";

import { useMemo, useState } from "react";

const CITIES_50 = [
  { id: "delhi", label: "Delhi / NCR (New Delhi)", isNew2026: false },
  { id: "mumbai", label: "Mumbai", isNew2026: false },
  { id: "kolkata", label: "Kolkata", isNew2026: false },
  { id: "chennai", label: "Chennai", isNew2026: false },
  { id: "bengaluru", label: "Bengaluru", isNew2026: true },
  { id: "pune", label: "Pune", isNew2026: true },
  { id: "hyderabad", label: "Hyderabad", isNew2026: true },
  { id: "ahmedabad", label: "Ahmedabad", isNew2026: true },
  { id: "other", label: "Other city (40% cap)", isNew2026: false },
] as const;

const PROOF_CHECKLIST = [
  {
    id: "form124",
    label: "Form 124 signed declaration (replacing legacy Form 12BB)",
    note: "Ensure PAN, employer TAN, and Tax Year 2026-27 match your payslip.",
  },
  {
    id: "rent-agreement",
    label: "Valid rent agreement + stamped rent receipts (if Old Regime HRA)",
    note: "Include landlord name, property address, rental period, and payment mode.",
  },
  {
    id: "landlord-pan",
    label: "Landlord PAN card copy (mandatory if annual rent > ₹1,00,000)",
    note: "Common payroll rejection: missing PAN or mismatch vs bank transfer.",
  },
  {
    id: "nps-employer",
    label: "Employer Corporate NPS contribution proof (if opted, up to 14% Basic in New Regime)",
    note: "Deductible under New Regime as well — confirm PRAN mapping with HR.",
  },
  {
    id: "80c-80d",
    label: "80C / 80D investment & health-insurance receipts (Old Regime only)",
    note: "Exclude preventive check-up amounts above ₹5,000 or non-qualifying policies.",
  },
  {
    id: "home-loan",
    label: "Home loan provisional interest certificate (Old Regime only)",
    note: "Attach lender PAN and co-owner share declaration if jointly held.",
  },
] as const;

function calcNewRegimeTax(taxable: number): number {
  const slabs: Array<[number, number]> = [
    [400000, 0],
    [800000, 0.05],
    [1200000, 0.1],
    [1600000, 0.15],
    [2000000, 0.2],
    [2400000, 0.25],
    [Infinity, 0.3],
  ];
  let tax = 0;
  let prev = 0;
  for (const [limit, rate] of slabs) {
    if (taxable <= prev) break;
    tax += (Math.min(taxable, limit) - prev) * rate;
    prev = limit;
  }
  return Math.round(tax * 1.04);
}

function calcOldRegimeTax(taxable: number): number {
  const slabs: Array<[number, number]> = [
    [250000, 0],
    [500000, 0.05],
    [1000000, 0.2],
    [Infinity, 0.3],
  ];
  let tax = 0;
  let prev = 0;
  for (const [limit, rate] of slabs) {
    if (taxable <= prev) break;
    tax += (Math.min(taxable, limit) - prev) * rate;
    prev = limit;
  }
  return Math.round(tax * 1.04);
}

function formatInr(value: number): string {
  return `₹${Math.max(0, Math.round(value)).toLocaleString("en-IN")}`;
}

export function TaxHraCheckerClient() {
  const [grossSalary, setGrossSalary] = useState(2000000);
  const [basicAnnual, setBasicAnnual] = useState(1000000);
  const [hraReceived, setHraReceived] = useState(500000);
  const [annualRent, setAnnualRent] = useState(480000);
  const [cityId, setCityId] = useState<string>("bengaluru");
  const [deductions80C, setDeductions80C] = useState(150000);
  const [deductions80D, setDeductions80D] = useState(25000);
  const [employerNps, setEmployerNps] = useState(0);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const result = useMemo(() => {
    const city = CITIES_50.find((c) => c.id === cityId) ?? CITIES_50[0];
    const capRate = city.id === "other" ? 0.4 : 0.5;
    const rentExcess = Math.max(0, annualRent - 0.1 * basicAnnual);
    const hraExempt = Math.max(
      0,
      Math.min(hraReceived, rentExcess, capRate * basicAnnual),
    );

    const newTaxable = Math.max(0, grossSalary - 75000 - employerNps);
    const newTax = newTaxable <= 1200000 ? 0 : calcNewRegimeTax(newTaxable);

    const oldTaxable = Math.max(
      0,
      grossSalary - 50000 - hraExempt - deductions80C - deductions80D - employerNps,
    );
    const oldTax = oldTaxable <= 500000 ? 0 : calcOldRegimeTax(oldTaxable);

    const delta = oldTax - newTax;
    return {
      city,
      capPct: capRate * 100,
      hraExempt,
      newTaxable,
      newTax,
      oldTaxable,
      oldTax,
      delta,
      recommended: delta >= 0 ? "New Regime" : "Old Regime",
      savings: Math.abs(delta),
    };
  }, [
    grossSalary,
    basicAnnual,
    hraReceived,
    annualRent,
    cityId,
    deductions80C,
    deductions80D,
    employerNps,
  ]);

  const inputStyle = {
    background: "var(--surface)",
    borderColor: "var(--line)",
    color: "var(--ink)",
  };

  return (
    <div className="mt-8 space-y-8">
      <section
        className="grid gap-6 rounded-xl border p-6 sm:grid-cols-2"
        style={{ background: "var(--surface)", borderColor: "var(--line)" }}
      >
        <div className="space-y-4">
          <h2
            className="text-2xl"
            style={{ fontFamily: "var(--font-serif)", color: "var(--ink)" }}
          >
            Annual salary &amp; HRA inputs
          </h2>

          <label className="block text-sm">
            <span className="font-medium">Annual Gross Salary (₹)</span>
            <input
              type="number"
              min={0}
              step={10000}
              value={grossSalary}
              onChange={(e) => setGrossSalary(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded border px-3 py-2"
              style={inputStyle}
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium">Annual Basic Salary (₹)</span>
            <input
              type="number"
              min={0}
              step={10000}
              value={basicAnnual}
              onChange={(e) => setBasicAnnual(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded border px-3 py-2"
              style={inputStyle}
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium">Annual HRA Received (₹)</span>
            <input
              type="number"
              min={0}
              step={5000}
              value={hraReceived}
              onChange={(e) => setHraReceived(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded border px-3 py-2"
              style={inputStyle}
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium">Annual Rent Paid (₹)</span>
            <input
              type="number"
              min={0}
              step={5000}
              value={annualRent}
              onChange={(e) => setAnnualRent(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded border px-3 py-2"
              style={inputStyle}
            />
          </label>
        </div>

        <div className="space-y-4">
          <h2
            className="text-2xl"
            style={{ fontFamily: "var(--font-serif)", color: "var(--ink)" }}
          >
            City cap &amp; deductions
          </h2>

          <label className="block text-sm">
            <span className="font-medium">Work City (Expanded 50% HRA Metro List)</span>
            <select
              value={cityId}
              onChange={(e) => setCityId(e.target.value)}
              className="mt-1 w-full rounded border px-3 py-2"
              style={inputStyle}
            >
              {CITIES_50.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.label}
                  {city.isNew2026 ? " — verify employer 50% rollout" : ""}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium">80C Investments (Old Regime, max ₹1,50,000)</span>
            <input
              type="number"
              min={0}
              max={150000}
              step={5000}
              value={deductions80C}
              onChange={(e) =>
                setDeductions80C(Math.min(150000, Number(e.target.value) || 0))
              }
              className="mt-1 w-full rounded border px-3 py-2"
              style={inputStyle}
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium">80D Health Insurance (Old Regime)</span>
            <input
              type="number"
              min={0}
              step={5000}
              value={deductions80D}
              onChange={(e) => setDeductions80D(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded border px-3 py-2"
              style={inputStyle}
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium">Employer Corporate NPS (Both Regimes)</span>
            <input
              type="number"
              min={0}
              step={5000}
              value={employerNps}
              onChange={(e) => setEmployerNps(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded border px-3 py-2"
              style={inputStyle}
            />
          </label>
        </div>
      </section>

      <section
        className="rounded-xl border p-6"
        style={{ background: "var(--surface)", borderColor: "var(--line)" }}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest" style={{ color: "var(--muted)" }}>
              Estimated Regime Winner (incl. 4% cess)
            </p>
            <h2
              className="mt-1 text-3xl"
              style={{ fontFamily: "var(--font-serif)", color: "var(--forest)" }}
            >
              {result.recommended} saves {formatInr(result.savings)} / year
            </h2>
          </div>
          <div className="text-sm" style={{ color: "var(--muted)" }}>
            HRA cap applied: <strong>{result.capPct}% of Basic</strong> · Exempt:{" "}
            <strong>{formatInr(result.hraExempt)}</strong>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div
            className="rounded-lg border p-4"
            style={{
              borderColor:
                result.recommended === "New Regime" ? "var(--forest)" : "var(--line)",
              background:
                result.recommended === "New Regime" ? "var(--mint)" : "var(--paper)",
            }}
          >
            <p className="text-xs uppercase tracking-wide" style={{ color: "var(--muted)" }}>
              New Regime (₹75,000 Std. Ded.)
            </p>
            <p className="mt-1 text-2xl font-bold">{formatInr(result.newTax)}</p>
            <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
              Taxable income: {formatInr(result.newTaxable)}
            </p>
          </div>
          <div
            className="rounded-lg border p-4"
            style={{
              borderColor:
                result.recommended === "Old Regime" ? "var(--forest)" : "var(--line)",
              background:
                result.recommended === "Old Regime" ? "var(--mint)" : "var(--paper)",
            }}
          >
            <p className="text-xs uppercase tracking-wide" style={{ color: "var(--muted)" }}>
              Old Regime (₹50,000 Std. Ded. + HRA + 80C/80D)
            </p>
            <p className="mt-1 text-2xl font-bold">{formatInr(result.oldTax)}</p>
            <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
              Taxable income: {formatInr(result.oldTaxable)}
            </p>
          </div>
        </div>
      </section>

      <section
        className="rounded-xl border p-6"
        style={{ background: "var(--surface)", borderColor: "var(--line)" }}
      >
        <h2
          className="text-2xl"
          style={{ fontFamily: "var(--font-serif)", color: "var(--ink)" }}
        >
          Form 124 Proof Submission Checklist
        </h2>
        <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
          Tick items before uploading to payroll to avoid common rejections.
          Progress stays only in this tab.
        </p>
        <ul className="mt-4 space-y-3">
          {PROOF_CHECKLIST.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-lg border p-3"
              style={{ borderColor: "var(--line)", background: "var(--paper)" }}
            >
              <input
                type="checkbox"
                id={item.id}
                checked={!!checked[item.id]}
                onChange={(e) =>
                  setChecked((prev) => ({ ...prev, [item.id]: e.target.checked }))
                }
                className="mt-1 h-4 w-4"
              />
              <label htmlFor={item.id} className="text-sm">
                <span className="font-medium block">{item.label}</span>
                <span className="text-xs" style={{ color: "var(--muted)" }}>
                  {item.note}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
