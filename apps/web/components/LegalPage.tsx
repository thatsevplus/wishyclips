import Link from "next/link";
import { LEGAL } from "@/lib/legal";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <Link href="/" className="font-display text-lg font-bold">
        wishy<span className="text-gold-400">clips</span>
      </Link>
      <h1 className="mt-10 font-display text-4xl font-bold text-gold-300">{title}</h1>
      <p className="mt-2 text-sm text-champagne/50">Last updated: {LEGAL.lastUpdated}</p>
      <article className="mt-8 space-y-4 leading-relaxed text-champagne/80 [&_a]:text-gold-300 [&_a]:underline [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-champagne [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-champagne">
        {children}
      </article>
    </main>
  );
}

export function CompanyBlock() {
  return (
    <p>
      <strong>{LEGAL.company}</strong>, {LEGAL.form}
      {LEGAL.registryCode && <>, registry code {LEGAL.registryCode}</>}
      {LEGAL.vatNumber && <>, VAT {LEGAL.vatNumber}</>}. Address: {LEGAL.address}. Email:{" "}
      <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.
    </p>
  );
}
