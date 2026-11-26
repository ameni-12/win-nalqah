import { Link } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { cn } from '@/lib/cn'

export function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <Link to={ROUTES.home} className="inline-flex items-center gap-2.5" aria-label="Win Nal9ah — home">
      <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={tone === 'dark' ? '#0B1F3A' : '#F4ECDD'} />
        <path d="M8 13h16l-1.6 11.2A2 2 0 0 1 20.4 26h-8.8a2 2 0 0 1-2-1.8z" fill="#14B8A6" />
        <path d="M12 13v-2a4 4 0 0 1 8 0v2" fill="none" stroke="#F2B35E" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className={cn('font-display text-xl font-semibold tracking-tight', tone === 'dark' ? 'text-navy' : 'text-beige')}>
        Win Nal<span className={tone === 'dark' ? 'text-brown' : 'text-amber'}>9</span>ah
      </span>
    </Link>
  )
}
