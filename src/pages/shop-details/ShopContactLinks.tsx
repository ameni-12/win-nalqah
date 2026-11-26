import { ExternalLink, Globe, Mail, MessageCircle, Phone } from 'lucide-react'
import type { Shop } from '@/types/marketplace'
import { buttonStyles } from '@/components/ui/button-styles'

const hasContactDetails = (shop: Shop) =>
  Boolean(shop.contact?.email || shop.contact?.phone || shop.contact?.whatsapp || shop.contact?.website || shop.socialLinks?.length)

const externalLinkProps = { target: '_blank', rel: 'noopener noreferrer' } as const

const whatsappUrl = (number: string) => `https://wa.me/${number.replace(/\D/g, '')}`

/** Contact actions shown in the profile header. Renders nothing when the shop shared no details. */
export function ShopContactActions({ shop }: { shop: Shop }) {
  const { contact, socialLinks = [] } = shop
  if (!hasContactDetails(shop)) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      {contact?.email && (
        <a href={`mailto:${contact.email}`} className={buttonStyles({ variant: 'secondary' })}>
          <Mail className="size-4" aria-hidden="true" />
          Email the shop
        </a>
      )}
      {contact?.whatsapp && (
        <a href={whatsappUrl(contact.whatsapp)} className={buttonStyles({ variant: 'outline' })} {...externalLinkProps}>
          <MessageCircle className="size-4" aria-hidden="true" />
          WhatsApp
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
      {contact?.phone && (
        <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className={buttonStyles({ variant: 'outline' })}>
          <Phone className="size-4" aria-hidden="true" />
          Call
        </a>
      )}
      {contact?.website && (
        <a href={contact.website} className={buttonStyles({ variant: 'outline' })} {...externalLinkProps}>
          <Globe className="size-4" aria-hidden="true" />
          Website
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
      {socialLinks.map((link) => (
        <a
          key={link.url}
          href={link.url}
          className={buttonStyles({ variant: 'ghost', size: 'md' })}
          {...externalLinkProps}
        >
          {link.label}
          <ExternalLink className="size-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ))}
    </div>
  )
}

/** Contact details as a definition list for the About section. */
export function ShopContactList({ shop }: { shop: Shop }) {
  const { contact, socialLinks = [] } = shop

  if (!hasContactDetails(shop)) {
    return <p className="text-sm text-muted">This shop hasn’t shared contact details yet.</p>
  }

  const linkClass = 'font-medium text-turquoise-700 hover:text-navy hover:underline break-all'

  return (
    <ul className="space-y-2 text-sm">
      {contact?.email && (
        <li className="flex items-center gap-2">
          <Mail className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <a href={`mailto:${contact.email}`} className={linkClass}>
            {contact.email}
          </a>
        </li>
      )}
      {contact?.phone && (
        <li className="flex items-center gap-2">
          <Phone className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className={linkClass}>
            {contact.phone}
          </a>
        </li>
      )}
      {contact?.whatsapp && (
        <li className="flex items-center gap-2">
          <MessageCircle className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <a href={whatsappUrl(contact.whatsapp)} className={linkClass} {...externalLinkProps}>
            WhatsApp
          </a>
        </li>
      )}
      {contact?.website && (
        <li className="flex items-center gap-2">
          <Globe className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <a href={contact.website} className={linkClass} {...externalLinkProps}>
            {contact.website.replace(/^https?:\/\//, '')}
          </a>
        </li>
      )}
      {socialLinks.map((link) => (
        <li key={link.url} className="flex items-center gap-2">
          <ExternalLink className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <a href={link.url} className={linkClass} {...externalLinkProps}>
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  )
}
