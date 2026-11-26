import type { ReactNode } from 'react'
import { BadgeCheck, HandCoins, Store } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'

const PERKS = [
  { icon: Store, text: 'Hundreds of local shops and artisans in one place' },
  { icon: HandCoins, text: 'Pay cash on delivery or when you pick up in store' },
  { icon: BadgeCheck, text: 'Verified sellers and order tracking from your account' },
]

/** Split screen: form on the left, brand panel on wide screens. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100svh-4.5rem)] lg:grid-cols-[1fr_1.05fr]">
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md motion-safe:animate-[fade-up_400ms_ease-out_both]">
          <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>

      <aside className="relative hidden overflow-hidden bg-navy lg:block" aria-hidden="true">
        <img src="/images/hero/medina-store.webp" alt="" className="absolute inset-0 size-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/70 to-navy/20" />
        <div className="absolute -top-24 -right-24 size-96 rounded-full bg-turquoise/25 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-12 text-beige">
          <Logo tone="light" />
          <div>
            <p className="max-w-md font-display text-4xl leading-tight font-semibold text-white">
              Shop the souk without leaving home.
            </p>
            <ul className="mt-8 space-y-4">
              {PERKS.map((perk) => (
                <li key={perk.text} className="flex items-center gap-3 text-beige/90">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-white/10 text-amber ring-1 ring-white/15">
                    <perk.icon className="size-4.5" />
                  </span>
                  {perk.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  )
}
