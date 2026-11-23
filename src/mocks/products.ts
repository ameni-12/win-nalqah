// TEMPORARY development data — replaced by the API once the backend exists.
import type { Product, ProductVariant } from '@/types/marketplace'
import { categorySummary } from './categories'
import { shopSummary } from './shops'
import { mockImage } from './utils'

type VariantInput = [label: string, price: number, stock: number]

/** Builds variants for a single-attribute product, e.g. Size: 22 cm / 28 cm. */
function variants(productId: string, attribute: string, options: VariantInput[]): ProductVariant[] {
  return options.map(([label, price, stock], index) => ({
    id: `${productId}-v${index + 1}`,
    sku: `${productId.replace('prod-', '').toUpperCase()}-${index + 1}`,
    label,
    attributes: { [attribute]: label },
    price,
    stock,
  }))
}

const lowestPrice = (items: ProductVariant[]) => Math.min(...items.map((variant) => variant.price))

type ProductInput = Omit<Product, 'price'>

const product = (input: ProductInput): Product => ({ ...input, price: lowestPrice(input.variants) })

/** Ordered by popularity (the API will sort by real sales/interaction data). */
export const mockProducts: Product[] = [
  product({
    id: 'prod-fish-plate',
    slug: 'hand-painted-nabeul-fish-plate',
    name: 'Hand-painted fish plate',
    description: 'Glazed ceramic plate with the traditional Nabeul fish motif, painted and signed by hand.',
    images: [mockImage('product-nabeul-plate'), '/images/hero/nabeul-ceramist.webp'],
    variants: variants('prod-fish-plate', 'Size', [
      ['22 cm', 36, 6],
      ['28 cm', 48, 4],
      ['34 cm', 65, 1],
    ]),
    madeToOrder: false,
    category: categorySummary('handmade-crafts'),
    shop: shopSummary('dar-fakhar-nabeul'),
    createdAt: '2025-04-02T09:00:00Z',
  }),
  product({
    id: 'prod-jebba',
    slug: 'embroidered-mens-jebba',
    name: 'Embroidered men’s jebba',
    description: 'Wool jebba with hand-stitched silk embroidery, tailored to your measurements.',
    images: [mockImage('product-jebba')],
    variants: variants('prod-jebba', 'Size', [
      ['M', 420, 0],
      ['L', 420, 0],
      ['XL', 450, 0],
    ]),
    madeToOrder: true,
    category: categorySummary('fashion'),
    shop: shopSummary('el-hedi-chechia'),
    createdAt: '2025-03-10T09:00:00Z',
  }),
  product({
    id: 'prod-harissa',
    slug: 'homemade-harissa',
    name: 'Homemade harissa',
    description: 'Sun-dried Nabeul chillies, garlic and coriander, prepared in small batches.',
    images: [mockImage('product-harissa')],
    variants: variants('prod-harissa', 'Weight', [
      ['380 g', 9.5, 40],
      ['750 g', 16, 12],
    ]),
    madeToOrder: false,
    category: categorySummary('food-grocery'),
    shop: shopSummary('dar-ommi-terroir'),
    createdAt: '2025-09-20T09:00:00Z',
  }),
  product({
    id: 'prod-mini-tajine',
    slug: 'mini-tajine-with-stand',
    name: 'Mini tajine with tile stand',
    description: 'Decorative ceramic tajine on a matching hand-painted tile base.',
    images: [mockImage('product-mini-tajine')],
    variants: variants('prod-mini-tajine', 'Colour', [
      ['Blue', 35, 2],
      ['Green', 35, 1],
    ]),
    madeToOrder: false,
    category: categorySummary('home-decor'),
    shop: shopSummary('dar-fakhar-nabeul'),
    createdAt: '2025-06-15T09:00:00Z',
  }),
  product({
    id: 'prod-makroudh',
    slug: 'makroudh',
    name: 'Makroudh',
    description: 'Semolina pastries filled with date paste and dipped in honey syrup, fried every afternoon.',
    images: [mockImage('product-makroudh')],
    variants: variants('prod-makroudh', 'Box', [
      ['500 g', 18, 30],
      ['1 kg', 34, 15],
    ]),
    madeToOrder: false,
    category: categorySummary('food-grocery'),
    shop: shopSummary('mkhabez-hergla'),
    createdAt: '2025-09-05T09:00:00Z',
  }),
  product({
    id: 'prod-dates',
    slug: 'deglet-nour-dates',
    name: 'Deglet Nour dates',
    description: 'Branch dates from the oases of Douz, harvested this season.',
    images: [mockImage('product-dates')],
    variants: variants('prod-dates', 'Weight', [
      ['1 kg', 14, 50],
      ['3 kg box', 38, 8],
    ]),
    madeToOrder: false,
    category: categorySummary('food-grocery'),
    shop: shopSummary('dar-ommi-terroir'),
    createdAt: '2025-10-12T09:00:00Z',
  }),
  product({
    id: 'prod-olive-oil',
    slug: 'extra-virgin-olive-oil',
    name: 'Extra virgin olive oil',
    description: 'Cold-pressed Chemlali olive oil from family groves near Sfax.',
    images: [mockImage('product-oil-honey')],
    variants: variants('prod-olive-oil', 'Volume', [
      ['1 L', 28, 0],
      ['5 L', 120, 0],
    ]),
    madeToOrder: false,
    category: categorySummary('food-grocery'),
    shop: shopSummary('dar-ommi-terroir'),
    createdAt: '2025-11-01T09:00:00Z',
  }),
  product({
    id: 'prod-silk-tassel',
    slug: 'hand-knotted-silk-tassel',
    name: 'Hand-knotted silk tassel',
    description: 'Replacement silk tassel for chechias, knotted by hand in the souk.',
    images: [mockImage('product-silk-tassel'), mockImage('shop-chechia')],
    variants: variants('prod-silk-tassel', 'Colour', [
      ['Red', 12, 25],
      ['Black', 12, 10],
    ]),
    madeToOrder: false,
    category: categorySummary('fashion'),
    shop: shopSummary('el-hedi-chechia'),
    createdAt: '2025-05-18T09:00:00Z',
  }),
  product({
    id: 'prod-tabouna',
    slug: 'tabouna-bread',
    name: 'Tabouna bread',
    description: 'Round flatbread baked against the walls of a clay oven.',
    images: [mockImage('product-tabouna-bread')],
    variants: variants('prod-tabouna', 'Option', [['Standard', 1.5, 60]]),
    madeToOrder: false,
    category: categorySummary('food-grocery'),
    shop: shopSummary('mkhabez-hergla'),
    createdAt: '2025-08-30T09:00:00Z',
  }),
  product({
    id: 'prod-mergoum-rug',
    slug: 'flat-woven-mergoum-rug',
    name: 'Flat-woven mergoum rug',
    description: 'Wool rug with geometric Kairouan motifs in red and ochre, woven on order.',
    images: [],
    variants: variants('prod-mergoum-rug', 'Size', [
      ['120 × 180 cm', 640, 0],
      ['160 × 230 cm', 980, 0],
    ]),
    madeToOrder: true,
    category: categorySummary('home-decor'),
    shop: shopSummary('zarbia-kairouan'),
    createdAt: '2026-02-14T09:00:00Z',
  }),
  product({
    id: 'prod-zarbia-carpet',
    slug: 'knotted-zarbia-carpet',
    name: 'Knotted zarbia carpet',
    description: 'Hand-knotted wool carpet, labelled with the weaver’s name and loom time.',
    images: [mockImage('shop-kairouan-carpets')],
    variants: variants('prod-zarbia-carpet', 'Size', [['150 × 200 cm', 1850, 1]]),
    madeToOrder: false,
    category: categorySummary('home-decor'),
    shop: shopSummary('zarbia-kairouan'),
    createdAt: '2026-01-20T09:00:00Z',
  }),
  product({
    id: 'prod-jasmine-essence',
    slug: 'jasmine-essence',
    name: 'Jasmine essence',
    description: 'Pure Tunisian jasmine essence in a hand-blown glass vial.',
    images: [],
    variants: variants('prod-jasmine-essence', 'Volume', [
      ['10 ml', 22, 18],
      ['30 ml', 55, 6],
    ]),
    madeToOrder: false,
    category: categorySummary('beauty'),
    shop: shopSummary('attar-el-medina'),
    createdAt: '2026-04-08T09:00:00Z',
  }),
]
