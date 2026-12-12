import type { Metadata } from 'next'
import Link from 'next/link'
import { Sea } from '@/components/Skipper'

export const metadata: Metadata = {
  title: 'Page not found',
}

export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col bg-flag text-ink">
      <header className="container-wide flex h-[84px] items-center">
        <Link href="/" className="type-wide flex h-11 items-center rounded-full border border-[var(--line)] bg-[rgba(3,7,13,0.72)] px-5 text-[15px] leading-none">
          Mathias<span className="text-signal">.</span>dev
        </Link>
      </header>

      <section className="container-wide flex flex-1 flex-col justify-center py-6">
        <p className="type-wide text-[clamp(4.5rem,min(15vw,22vh),13rem)] leading-[0.8] text-transparent [-webkit-text-stroke:2px_rgba(236,239,242,0.6)]">
          404
        </p>
        <h1 className="type-wide mt-6 text-[clamp(2rem,min(5vw,8vh),4.6rem)]">Off the chart.</h1>
        <p className="mt-5 max-w-[38ch] text-[clamp(1.05rem,1.4vw,1.25rem)] leading-relaxed text-[rgba(236,239,242,0.88)]">
          This page isn&apos;t on any chart I have. It may have moved, or the link has a typo. The harbour is back this way.
        </p>
        <Link
          href="/"
          className="group mt-8 inline-flex w-fit items-center rounded-full bg-signal px-7 py-4 text-[15px] font-semibold text-void transition-colors duration-300 hover:bg-ink"
        >
          Back to the homepage
        </Link>
      </section>

      <Sea drift />
    </main>
  )
}
