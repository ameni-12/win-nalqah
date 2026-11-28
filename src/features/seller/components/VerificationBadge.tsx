import { BadgeCheck, CircleDashed, Clock, XCircle, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { VerificationStatus } from '@/types/seller'

const VERIFICATION_META: Record<VerificationStatus, { label: string; icon: LucideIcon; className: string }> = {
  unverified: { label: 'Not verified', icon: CircleDashed, className: 'bg-white/10 text-beige ring-white/20' },
  pending: { label: 'Verification pending', icon: Clock, className: 'bg-amber/20 text-amber ring-amber/40' },
  verified: { label: 'Verified shop', icon: BadgeCheck, className: 'bg-turquoise/20 text-turquoise ring-turquoise/40' },
  rejected: { label: 'Verification declined', icon: XCircle, className: 'bg-red-500/20 text-red-200 ring-red-300/40' },
}

/** Status pill for dark (navy) headers; icon + label, never colour alone. */
export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const meta = VERIFICATION_META[status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full whitespace-nowrap px-2.5 py-0.5 text-xs font-semibold ring-1', meta.className)}>
      <meta.icon className="size-3.5" aria-hidden="true" />
      {meta.label}
    </span>
  )
}
