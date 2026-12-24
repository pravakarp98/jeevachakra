import { Suspense } from 'react';
import { io } from 'next/cache';
import Link from 'next/link';
import { ArrowLeft, Compass, Loader2 } from 'lucide-react';
import { calculateKundli } from '@/lib/astro-engine';
import { parseBirthInputFromParams } from '@/lib/timezone';
import { ReportView } from '@/components/ReportView';

async function ChartReportLoader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await io();
  const resolved = await searchParams;
  const input = parseBirthInputFromParams(resolved);

  if (!input) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full rounded-2xl border border-[#e6e0d5] bg-white p-8 text-center space-y-5 shadow-sm">
          <div className="mx-auto w-12 h-12 rounded-full bg-[#f5efe4] flex items-center justify-center text-[#a67f43]">
            <Compass className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-semibold text-[#1a1815]">
              No Birth Details Found
            </h1>
            <p className="text-sm text-[#58524a]">
              Enter a date, time, and place of birth on the home screen to generate a complete Vedic Kundli report.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1a1815] hover:bg-[#2c2822] text-[#faf8f4] px-5 py-2.5 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    );
  }

  const report = calculateKundli(input);
  return <ReportView report={report} />;
}

function ChartLoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#a67f43]" />
        <p className="font-serif text-xl text-[#1a1815]">Computing Birth Chart…</p>
        <p className="text-xs text-[#827b71]">
          Calculating sidereal longitudes, Shodashvarga &amp; Vimshottari Dasha
        </p>
      </div>
    </div>
  );
}

export default function ChartPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ChartLoadingFallback />}>
      <ChartReportLoader searchParams={searchParams} />
    </Suspense>
  );
}
