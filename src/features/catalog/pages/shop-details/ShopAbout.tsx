import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { paths } from '@/config/routes'
import type { Shop } from '@/types/marketplace'
import { ShopContactList } from './ShopContactLinks'

function DetailGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-line pt-5 first:border-t-0 first:pt-0">
      <h3 className="font-sans text-xs font-semibold tracking-wide text-muted uppercase">{title}</h3>
      <div className="mt-2">{children}</div>
    </div>
  )
}

export function ShopAbout({ shop }: { shop: Shop }) {
  const paragraphs = (shop.about ?? shop.description).split(/\n{2,}/)

  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-36">
      <h2 id="about-title" className="text-2xl font-semibold sm:text-3xl">
        About {shop.name}
      </h2>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-ink/85">
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <aside aria-label="Business details" className="space-y-5 rounded-lg border border-line bg-white p-6">
          <DetailGroup title="Category">
            <Link
              to={paths.shopsByCategory(shop.category.slug)}
              className="font-medium text-navy hover:text-turquoise-700 hover:underline"
            >
              {shop.category.name}
            </Link>
          </DetailGroup>

          <DetailGroup title="Location">
            <p className="font-medium text-navy">{shop.location.city}</p>
            <p className="text-sm text-muted">Governorate of {shop.location.governorate}</p>
          </DetailGroup>

          <DetailGroup title="Opening hours">
            {shop.openingHours?.length ? (
              <table className="w-full text-sm">
                <caption className="sr-only">Opening hours</caption>
                <tbody>
                  {shop.openingHours.map((entry) => (
                    <tr key={entry.days}>
                      <th scope="row" className="py-1 pr-4 text-left font-medium text-ink">
                        {entry.days}
                      </th>
                      <td className={entry.hours ? 'py-1 text-right text-ink' : 'py-1 text-right text-muted'}>
                        {entry.hours ?? 'Closed'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-sm text-muted">Opening hours not provided.</p>
            )}
          </DetailGroup>

          <DetailGroup title="Contact">
            <ShopContactList shop={shop} />
          </DetailGroup>
        </aside>
      </div>
    </section>
  )
}
