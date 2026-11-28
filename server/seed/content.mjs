// Hand-written content the seed generator draws from. Everything here is fictional:
// shop names, people and reviews are invented; coordinates are approximate town centres.

/** Main towns used by the seed, with approximate centre coordinates [lng, lat]. */
export const TOWNS = {
  Tunis: { governorate: 'Tunis', coords: [10.1815, 36.8065] },
  'La Marsa': { governorate: 'Tunis', coords: [10.3247, 36.8782] },
  'Sidi Bou Saïd': { governorate: 'Tunis', coords: [10.3417, 36.8687] },
  Ariana: { governorate: 'Ariana', coords: [10.1956, 36.8625] },
  'Ben Arous': { governorate: 'Ben Arous', coords: [10.2189, 36.7531] },
  Manouba: { governorate: 'La Manouba', coords: [10.0972, 36.8081] },
  Nabeul: { governorate: 'Nabeul', coords: [10.7376, 36.4561] },
  Hammamet: { governorate: 'Nabeul', coords: [10.6167, 36.4] },
  Kélibia: { governorate: 'Nabeul', coords: [11.0939, 36.8475] },
  Zaghouan: { governorate: 'Zaghouan', coords: [10.1429, 36.4029] },
  Bizerte: { governorate: 'Bizerte', coords: [9.8739, 37.2744] },
  Sejnane: { governorate: 'Bizerte', coords: [9.2381, 37.0564] },
  Béja: { governorate: 'Béja', coords: [9.1817, 36.7256] },
  Tabarka: { governorate: 'Jendouba', coords: [8.758, 36.9544] },
  Jendouba: { governorate: 'Jendouba', coords: [8.7802, 36.5011] },
  'Le Kef': { governorate: 'Le Kef', coords: [8.7149, 36.1826] },
  Siliana: { governorate: 'Siliana', coords: [9.3708, 36.0849] },
  Sousse: { governorate: 'Sousse', coords: [10.6084, 35.8256] },
  Hergla: { governorate: 'Sousse', coords: [10.509, 36.03] },
  Monastir: { governorate: 'Monastir', coords: [10.8113, 35.7643] },
  Moknine: { governorate: 'Monastir', coords: [10.9, 35.6333] },
  Mahdia: { governorate: 'Mahdia', coords: [11.0622, 35.5047] },
  'El Jem': { governorate: 'Mahdia', coords: [10.7128, 35.2964] },
  Sfax: { governorate: 'Sfax', coords: [10.7603, 34.7406] },
  Kairouan: { governorate: 'Kairouan', coords: [10.0963, 35.6781] },
  Kasserine: { governorate: 'Kasserine', coords: [8.8365, 35.1676] },
  'Sidi Bouzid': { governorate: 'Sidi Bouzid', coords: [9.4849, 35.0382] },
  Gafsa: { governorate: 'Gafsa', coords: [8.7842, 34.425] },
  Tozeur: { governorate: 'Tozeur', coords: [8.1335, 33.9197] },
  Nefta: { governorate: 'Tozeur', coords: [7.8779, 33.8731] },
  Kébili: { governorate: 'Kébili', coords: [8.969, 33.7044] },
  Douz: { governorate: 'Kébili', coords: [9.0203, 33.4569] },
  Gabès: { governorate: 'Gabès', coords: [10.0982, 33.8815] },
  Médenine: { governorate: 'Médenine', coords: [10.5055, 33.3549] },
  Djerba: { governorate: 'Médenine', coords: [10.8575, 33.8758] },
  Zarzis: { governorate: 'Médenine', coords: [11.1122, 33.5039] },
  Tataouine: { governorate: 'Tataouine', coords: [10.4518, 32.9297] },
}

export const AREAS = ['Medina', 'Centre-ville', 'Souk district', 'Old town', 'Market square', 'Harbour quarter']

export const CATEGORIES = [
  { slug: 'fashion', name: 'Fashion', description: 'Chechias, jebbas and jewellery', icon: 'fashion', image: 'shop-chechia' },
  { slug: 'food-grocery', name: 'Food & Grocery', description: 'Harissa, dates, olive oil and pastries', icon: 'food', image: 'shop-sfax-grocer' },
  { slug: 'handmade-crafts', name: 'Handmade Crafts', description: 'Pottery, ceramics and weaving', icon: 'crafts', image: 'shop-nabeul-pottery' },
  { slug: 'home-decor', name: 'Home & Decor', description: 'Carpets, tableware and lighting', icon: 'home', image: 'shop-kairouan-carpets' },
  { slug: 'beauty', name: 'Beauty', description: 'Perfumes, henna and natural care', icon: 'beauty', image: 'shop-perfume' },
  { slug: 'services', name: 'Services', description: 'Repairs, tailoring and events', icon: 'services', image: 'shop-tunis-tailor' },
]

/**
 * Shops. The first twelve match the frontend mock catalogue (same names, slugs and towns) so the
 * UI keeps working when it switches to the API; the rest extend coverage across governorates.
 * `hours` picks a weekly schedule from HOURS below.
 */
export const SHOPS = [
  { name: 'Dar Fakhar', slug: 'dar-fakhar-nabeul', category: 'handmade-crafts', town: 'Nabeul', featured: true, verification: 'verified', image: 'shop-nabeul-pottery', hours: 'workshop', since: '2025-03-14', description: 'Family pottery workshop shaping and hand-painting Nabeul ceramics for three generations.' },
  { name: 'El Hedi Chechia', slug: 'el-hedi-chechia', category: 'fashion', town: 'Tunis', featured: true, verification: 'verified', image: 'shop-chechia', hours: 'souk', since: '2025-02-02', description: 'Hand-felted chechias and traditional menswear from the heart of Souk Ech-Chaouachia.' },
  { name: 'Zarbia Kairouan', slug: 'zarbia-kairouan', category: 'home-decor', town: 'Kairouan', featured: true, verification: 'verified', image: 'shop-kairouan-carpets', hours: 'everyday', since: '2025-05-21', description: 'Hand-knotted zarbia and woven mergoum rugs made by artisan weavers of Kairouan.' },
  { name: 'Mkhabez Hergla', slug: 'mkhabez-hergla', category: 'food-grocery', town: 'Hergla', featured: true, verification: 'unverified', image: 'shop-hergla-bakery', hours: 'bakery', since: '2025-08-30', description: 'Wood-fired tabouna bread, makroudh and traditional pastries baked fresh every morning.' },
  { name: 'Attar El Medina', slug: 'attar-el-medina', category: 'beauty', town: 'Tunis', featured: false, verification: 'verified', image: 'shop-perfume', hours: 'souk', since: '2025-06-11', description: 'Jasmine, rose and amber essences blended by hand in the old medina of Tunis.' },
  { name: 'Atelier Fadhel', slug: 'atelier-fadhel', category: 'fashion', town: 'Sousse', featured: false, verification: 'pending', image: 'shop-sousse-jewelry', hours: 'standard', since: '2025-10-04', description: 'Silver jewellery crafted to order, inspired by Amazigh and Andalusian motifs.' },
  { name: 'Fakhar Guellala', slug: 'fakhar-guellala', category: 'handmade-crafts', town: 'Djerba', featured: false, verification: 'unverified', image: 'shop-guellala-pottery', hours: 'workshop', since: '2025-07-19', description: 'Unglazed clay jars and tableware from the historic potters’ village of Guellala.' },
  { name: 'Dar Ommi Terroir', slug: 'dar-ommi-terroir', category: 'food-grocery', town: 'Sfax', featured: false, verification: 'verified', image: 'shop-sfax-grocer', hours: 'grocer', since: '2025-09-08', description: 'Homemade harissa, Deglet Nour dates and cold-pressed olive oil from local farms.' },
  { name: 'Épices du Sahara', slug: 'epices-du-sahara', category: 'food-grocery', town: 'Douz', featured: false, verification: 'unverified', image: 'shop-douz-spices', hours: 'grocer', since: '2026-01-15', description: 'Ras el hanout, tabel, dried chillies and desert herbs sold by weight at the Douz market.' },
  { name: 'Henna Souk Jara', slug: 'henna-souk-jara', category: 'beauty', town: 'Gabès', featured: false, verification: 'unverified', image: 'shop-gabes-henna', hours: 'standard', since: '2026-03-02', description: 'Dried henna leaves and fine henna powder from the oasis of Gabès, ground on site.' },
  { name: 'Couture Lella', slug: 'couture-lella-sousse', category: 'services', town: 'Sousse', featured: false, verification: 'verified', image: 'shop-sousse-dressmaker', hours: 'standard', since: '2026-05-27', description: 'Dressmaking, alterations and made-to-measure traditional outfits in the Sousse medina.' },
  { name: 'Tailleur Ben Salah', slug: 'tailleur-ben-salah', category: 'services', town: 'Tunis', featured: false, verification: 'unverified', image: 'shop-tunis-tailor', hours: 'standard', since: '2026-08-12', description: 'Suits, hems and quick repairs by a master tailor with thirty years in Bab Souika.' },

  { name: 'Dar El Harir', slug: 'dar-el-harir-mahdia', category: 'fashion', town: 'Mahdia', featured: true, verification: 'verified', image: 'product-silk-tassel', hours: 'standard', since: '2025-04-03', description: 'Silk weaving from Mahdia: wedding shawls, tassels and hand-loomed scarves.' },
  { name: 'Bijoux Yasmina', slug: 'bijoux-yasmina-djerba', category: 'fashion', town: 'Djerba', featured: false, verification: 'verified', image: 'shop-sousse-jewelry', hours: 'everyday', since: '2025-11-20', description: 'Filigree silver and khomsa pendants made by a small family atelier in Houmt Souk.' },
  { name: 'Babouches Rania', slug: 'babouches-rania-kairouan', category: 'fashion', town: 'Kairouan', featured: false, verification: 'pending', image: 'product-jebba', hours: 'souk', since: '2026-04-09', description: 'Leather balgha slippers stitched by hand, in natural tones and bright embroidered fronts.' },
  { name: 'Maison Safsari', slug: 'maison-safsari-tunis', category: 'fashion', town: 'La Marsa', featured: false, verification: 'verified', image: 'product-jebba', hours: 'boutique', since: '2025-12-01', description: 'Contemporary takes on the jebba and safsari, cut from Tunisian linen and cotton.' },
  { name: 'Fil d’Or Atelier', slug: 'fil-d-or-atelier-monastir', category: 'fashion', town: 'Monastir', featured: false, verification: 'rejected', image: 'product-silk-tassel', hours: 'standard', since: '2026-09-14', description: 'Gold-thread embroidery for ceremonial blouses, waistcoats and bridal accessories.' },

  { name: 'Zitouna Oils', slug: 'zitouna-oils-sfax', category: 'food-grocery', town: 'Sfax', featured: true, verification: 'verified', image: 'product-oil-honey', hours: 'grocer', since: '2025-03-28', description: 'Single-estate olive oils from the groves around Sfax, pressed within a day of harvest.' },
  { name: 'Dattes de Tozeur', slug: 'dattes-de-tozeur', category: 'food-grocery', town: 'Tozeur', featured: false, verification: 'verified', image: 'product-dates', hours: 'grocer', since: '2025-10-17', description: 'Deglet Nour dates hand-sorted in the Tozeur oasis, sold on the branch or boxed.' },
  { name: 'Mielerie Zaghouan', slug: 'mielerie-zaghouan', category: 'food-grocery', town: 'Zaghouan', featured: false, verification: 'verified', image: 'product-oil-honey', hours: 'standard', since: '2026-02-11', description: 'Thyme and rosemary honey from hives on the slopes of Jebel Zaghouan.' },
  { name: 'Pâtisserie El Bey', slug: 'patisserie-el-bey-sousse', category: 'food-grocery', town: 'Sousse', featured: false, verification: 'pending', image: 'product-makroudh', hours: 'bakery', since: '2026-06-22', description: 'Samsa, baklawa and kaak warka made to family recipes, boxed for weddings and Eid.' },
  { name: 'Harissa Cap Bon', slug: 'harissa-cap-bon-kelibia', category: 'food-grocery', town: 'Kélibia', featured: false, verification: 'verified', image: 'product-harissa', hours: 'grocer', since: '2025-08-05', description: 'Sun-dried Cap Bon chillies pounded into harissa, plus tabel and preserved lemons.' },
  { name: 'Moulin El Kef', slug: 'moulin-el-kef', category: 'food-grocery', town: 'Le Kef', featured: false, verification: 'unverified', image: 'shop-douz-spices', hours: 'grocer', since: '2026-07-30', description: 'Stone-ground durum wheat, hand-rolled couscous and bsissa from the north-west highlands.' },

  { name: 'Poterie Sejnane', slug: 'poterie-sejnane', category: 'handmade-crafts', town: 'Sejnane', featured: true, verification: 'verified', image: 'shop-guellala-pottery', hours: 'workshop', since: '2025-06-30', description: 'Hand-shaped Sejnane pottery fired in open kilns and painted with ochre and black motifs.' },
  { name: 'Atelier Fekhar Moknine', slug: 'atelier-fekhar-moknine', category: 'handmade-crafts', town: 'Moknine', featured: false, verification: 'verified', image: 'product-mini-tajine', hours: 'workshop', since: '2025-09-25', description: 'Glazed tajines, mugs and serving bowls thrown on the wheel in Moknine.' },
  { name: 'Alfa & Co', slug: 'alfa-and-co-kasserine', category: 'handmade-crafts', town: 'Kasserine', featured: false, verification: 'pending', image: 'shop-kairouan-carpets', hours: 'standard', since: '2026-05-05', description: 'Baskets, mats and bags woven from alfa grass by a women’s cooperative near Kasserine.' },
  { name: 'Nahas El Medina', slug: 'nahas-el-medina-tunis', category: 'handmade-crafts', town: 'Tunis', featured: false, verification: 'verified', image: 'shop-nabeul-pottery', hours: 'souk', since: '2025-04-18', description: 'Chased copper trays, jugs and lanterns hammered in the coppersmiths’ souk.' },
  { name: 'Bois d’Olivier Sfax', slug: 'bois-d-olivier-sfax', category: 'handmade-crafts', town: 'Sfax', featured: false, verification: 'unverified', image: 'product-mini-tajine', hours: 'standard', since: '2026-10-02', description: 'Spoons, boards and bowls turned from fallen olive wood.' },

  { name: 'Mergoum Gafsa', slug: 'mergoum-gafsa', category: 'home-decor', town: 'Gafsa', featured: false, verification: 'verified', image: 'shop-kairouan-carpets', hours: 'standard', since: '2025-07-07', description: 'Bold geometric mergoum and kilim woven on village looms around Gafsa.' },
  { name: 'Fanous Sidi Bou', slug: 'fanous-sidi-bou', category: 'home-decor', town: 'Sidi Bou Saïd', featured: true, verification: 'verified', image: 'shop-nabeul-pottery', hours: 'everyday', since: '2025-05-02', description: 'Birdcage lamps, brass lanterns and blue-and-white ironwork from the village on the hill.' },
  { name: 'Kilim El Jem', slug: 'kilim-el-jem', category: 'home-decor', town: 'El Jem', featured: false, verification: 'pending', image: 'shop-kairouan-carpets', hours: 'everyday', since: '2026-03-21', description: 'Flat-woven kilims, runners and floor cushions in desert colours.' },
  { name: 'Dar Bahja Déco', slug: 'dar-bahja-deco-hammamet', category: 'home-decor', town: 'Hammamet', featured: false, verification: 'verified', image: 'product-nabeul-plate', hours: 'boutique', since: '2025-11-08', description: 'Cushions, ceramic clocks and tableware for bright, Mediterranean interiors.' },

  { name: 'Jasmin de Hammamet', slug: 'jasmin-de-hammamet', category: 'beauty', town: 'Hammamet', featured: false, verification: 'verified', image: 'shop-perfume', hours: 'boutique', since: '2025-06-01', description: 'Jasmine and orange-blossom waters distilled from Cap Bon gardens.' },
  { name: 'Savonnerie Zarzis', slug: 'savonnerie-zarzis', category: 'beauty', town: 'Zarzis', featured: false, verification: 'verified', image: 'shop-gabes-henna', hours: 'standard', since: '2025-12-15', description: 'Cold-process olive oil soaps and tfal clay masks made in small batches.' },
  { name: 'Hendi Kasserine', slug: 'hendi-kasserine', category: 'beauty', town: 'Kasserine', featured: false, verification: 'unverified', image: 'shop-perfume', hours: 'standard', since: '2026-08-27', description: 'Prickly pear seed oil pressed from fruit grown on the Kasserine plateau.' },

  { name: 'Réparation Express Ariana', slug: 'reparation-express-ariana', category: 'services', town: 'Ariana', featured: false, verification: 'verified', image: 'shop-tunis-tailor', hours: 'standard', since: '2025-10-28', description: 'Phone screens, batteries and small appliances repaired while you wait.' },
  { name: 'Vélo Atelier La Marsa', slug: 'velo-atelier-la-marsa', category: 'services', town: 'La Marsa', featured: false, verification: 'verified', image: 'shop-tunis-tailor', hours: 'boutique', since: '2026-01-22', description: 'Bicycle tune-ups, wheel truing and puncture repairs by the beach road.' },
  { name: 'Henna Art Bizerte', slug: 'henna-art-bizerte', category: 'services', town: 'Bizerte', featured: false, verification: 'pending', image: 'shop-gabes-henna', hours: 'boutique', since: '2026-06-03', description: 'Henna designs for weddings and outinga celebrations, at the studio or at home.' },
  { name: 'Studio Lumière Monastir', slug: 'studio-lumiere-monastir', category: 'services', town: 'Monastir', featured: false, verification: 'verified', image: 'shop-sousse-dressmaker', hours: 'standard', since: '2025-09-12', description: 'Portrait and event photography, plus passport photos printed in ten minutes.' },
  { name: 'Corail de Tabarka', slug: 'corail-de-tabarka', category: 'fashion', town: 'Tabarka', featured: false, verification: 'verified', image: 'shop-sousse-jewelry', hours: 'everyday', since: '2025-07-24', description: 'Silver and coral-red jewellery from the coast of Tabarka, polished in the shop.' },
  { name: 'Grenier de Béja', slug: 'grenier-de-beja', category: 'food-grocery', town: 'Béja', featured: false, verification: 'verified', image: 'shop-sfax-grocer', hours: 'grocer', since: '2025-10-09', description: 'Durum wheat, semolina, couscous and chickpeas from the farms of the Béja plain.' },
  { name: 'Jardins de Sidi Bouzid', slug: 'jardins-de-sidi-bouzid', category: 'food-grocery', town: 'Sidi Bouzid', featured: false, verification: 'pending', image: 'product-oil-honey', hours: 'grocer', since: '2026-04-28', description: 'Olive oil, almonds and dried chillies sold straight from family farms.' },
  { name: 'Tissage Siliana', slug: 'tissage-siliana', category: 'home-decor', town: 'Siliana', featured: false, verification: 'verified', image: 'shop-kairouan-carpets', hours: 'standard', since: '2025-11-30', description: 'Wool blankets, kilims and cushion covers woven by the mountain villages of Siliana.' },
  { name: 'Ksour Tataouine', slug: 'ksour-tataouine', category: 'handmade-crafts', town: 'Tataouine', featured: false, verification: 'unverified', image: 'shop-guellala-pottery', hours: 'everyday', since: '2026-09-03', description: 'Baskets, clay pieces and woven bags from the ksour villages of the south.' },
  { name: 'Tech Service Ben Arous', slug: 'tech-service-ben-arous', category: 'services', town: 'Ben Arous', featured: false, verification: 'verified', image: 'shop-tunis-tailor', hours: 'standard', since: '2026-03-10', description: 'Phone, laptop and small appliance repairs with a quote before any work.' },
  { name: 'Couture Manouba', slug: 'couture-manouba', category: 'services', town: 'Manouba', featured: false, verification: 'suspended', image: 'shop-sousse-dressmaker', hours: 'standard', since: '2026-02-18', description: 'Alterations and school-uniform tailoring for families in Manouba.' },
]

/** Weekly schedules (0 = Sunday … 6 = Saturday); missing days are closed. */
export const HOURS = {
  standard: { 1: ['09:00', '18:00'], 2: ['09:00', '18:00'], 3: ['09:00', '18:00'], 4: ['09:00', '18:00'], 5: ['09:00', '18:00'], 6: ['09:00', '14:00'] },
  souk: { 1: ['09:00', '17:00'], 2: ['09:00', '17:00'], 3: ['09:00', '17:00'], 4: ['09:00', '17:00'], 5: ['09:00', '13:00'], 6: ['09:00', '17:00'] },
  workshop: { 1: ['08:30', '18:00'], 2: ['08:30', '18:00'], 3: ['08:30', '18:00'], 4: ['08:30', '18:00'], 5: ['08:30', '18:00'], 6: ['08:30', '18:00'] },
  everyday: { 0: ['09:00', '19:00'], 1: ['09:00', '19:00'], 2: ['09:00', '19:00'], 3: ['09:00', '19:00'], 4: ['09:00', '19:00'], 5: ['09:00', '19:00'], 6: ['09:00', '19:00'] },
  bakery: { 0: ['06:00', '11:00'], 1: ['05:30', '13:00'], 2: ['05:30', '13:00'], 3: ['05:30', '13:00'], 4: ['05:30', '13:00'], 5: ['05:30', '13:00'], 6: ['05:30', '13:00'] },
  grocer: { 1: ['08:00', '19:00'], 2: ['08:00', '19:00'], 3: ['08:00', '19:00'], 4: ['08:00', '19:00'], 5: ['08:00', '19:00'], 6: ['08:00', '14:00'] },
  boutique: { 0: ['10:00', '14:00'], 2: ['10:00', '19:00'], 3: ['10:00', '19:00'], 4: ['10:00', '19:00'], 5: ['10:00', '19:00'], 6: ['10:00', '19:00'] },
}

/**
 * Product templates per category. `price` is the TND range for the first option; `steps`
 * multiplies it for later options. `stock` is the per-variant range; `madeToOrder` is a probability.
 */
export const PRODUCTS = {
  fashion: [
    { name: 'Red felted chechia', image: 'shop-chechia', attr: 'Size', options: ['56', '57', '58', '59'], steps: [1, 1, 1, 1], price: [35, 60], stock: [0, 12], description: 'Knitted wool felted, dyed deep red and shaped by hand over several days.' },
    { name: 'Linen jebba', image: 'product-jebba', attr: 'Size', options: ['M', 'L', 'XL'], steps: [1, 1, 1.08], price: [120, 260], stock: [0, 6], description: 'Loose, breathable jebba in Tunisian linen with a hand-stitched collar.' },
    { name: 'Embroidered blouse', image: 'product-jebba', attr: 'Size', options: ['S', 'M', 'L'], steps: [1, 1, 1], price: [70, 140], stock: [0, 8], description: 'Cotton blouse with traditional embroidery on the neckline and cuffs.' },
    { name: 'Silver khomsa pendant', image: 'shop-sousse-jewelry', attr: 'Finish', options: ['Polished', 'Oxidised'], steps: [1, 1.1], price: [60, 150], stock: [1, 10], description: 'Hand-cut khomsa in sterling silver, sold with a matching chain.' },
    { name: 'Filigree silver earrings', image: 'shop-sousse-jewelry', attr: 'Option', options: ['Standard'], steps: [1], price: [80, 180], stock: [0, 6], description: 'Fine filigree work in sterling silver, light enough for every day.' },
    { name: 'Leather balgha slippers', image: 'product-jebba', attr: 'Size', options: ['38', '40', '42', '44'], steps: [1, 1, 1, 1], price: [45, 90], stock: [0, 8], description: 'Soft leather slippers with a folded heel, stitched by hand.' },
    { name: 'Silk tassel keyring', image: 'product-silk-tassel', attr: 'Colour', options: ['Red', 'Gold', 'Turquoise'], steps: [1, 1, 1], price: [12, 25], stock: [3, 30], description: 'A small silk tassel on a brass ring, made from weaving offcuts.' },
    { name: 'Cotton fouta towel', image: 'product-silk-tassel', attr: 'Colour', options: ['Navy stripe', 'Sand stripe', 'Olive stripe'], steps: [1, 1, 1], price: [25, 45], stock: [2, 25], description: 'Flat-woven cotton fouta for the beach or the hammam; dries fast.' },
    { name: 'Hand-embroidered shawl', image: 'product-silk-tassel', attr: 'Option', options: ['Standard'], steps: [1], price: [150, 320], stock: [0, 3], madeToOrder: 0.5, description: 'Wedding shawl embroidered to order; allow two weeks.' },
  ],
  'food-grocery': [
    { name: 'Traditional harissa', image: 'product-harissa', attr: 'Weight', options: ['250 g', '500 g'], steps: [1, 1.8], price: [8, 16], stock: [5, 60], description: 'Sun-dried chillies, garlic and coriander, pounded and covered in olive oil.' },
    { name: 'Deglet Nour dates', image: 'product-dates', attr: 'Weight', options: ['500 g', '1 kg'], steps: [1, 1.85], price: [12, 28], stock: [5, 80], description: 'Translucent, honey-sweet dates from southern oases, sorted by hand.' },
    { name: 'Extra virgin olive oil', image: 'product-oil-honey', attr: 'Volume', options: ['0.75 L', '3 L'], steps: [1, 3.4], price: [22, 38], stock: [4, 50], description: 'Cold-pressed oil from Chemlali olives with a green, peppery finish.' },
    { name: 'Makroudh with dates', image: 'product-makroudh', attr: 'Box', options: ['12 pieces', '24 pieces'], steps: [1, 1.9], price: [15, 35], stock: [0, 20], description: 'Semolina pastries filled with date paste, fried and soaked in syrup.' },
    { name: 'Thyme honey', image: 'product-oil-honey', attr: 'Weight', options: ['250 g', '500 g'], steps: [1, 1.9], price: [25, 55], stock: [2, 30], description: 'Dark, aromatic honey from wild thyme on the northern hills.' },
    { name: 'Bsissa mix', image: 'shop-douz-spices', attr: 'Weight', options: ['500 g', '1 kg'], steps: [1, 1.8], price: [9, 18], stock: [5, 40], description: 'Roasted barley and chickpea flour with spices, for a quick breakfast.' },
    { name: 'Hand-rolled couscous', image: 'shop-douz-spices', attr: 'Weight', options: ['1 kg', '2 kg'], steps: [1, 1.9], price: [8, 16], stock: [5, 60], description: 'Durum wheat couscous rolled by hand and dried in the sun.' },
    { name: 'Tabouna bread', image: 'product-tabouna-bread', attr: 'Pack', options: ['2 loaves', '6 loaves'], steps: [1, 2.8], price: [2, 4], stock: [0, 0], madeToOrder: 1, description: 'Baked in a clay oven on the day you collect it.' },
    { name: 'Tabel spice blend', image: 'shop-douz-spices', attr: 'Weight', options: ['100 g', '250 g'], steps: [1, 2.2], price: [5, 12], stock: [5, 60], description: 'Coriander, caraway and chilli: the base of Tunisian home cooking.' },
    { name: 'Dried sun chillies', image: 'product-harissa', attr: 'Weight', options: ['100 g', '250 g'], steps: [1, 2.2], price: [4, 10], stock: [5, 60], description: 'Whole Baklouti chillies, strung and dried on rooftops.' },
    { name: 'Samsa almond pastries', image: 'product-makroudh', attr: 'Box', options: ['12 pieces', '24 pieces'], steps: [1, 1.9], price: [18, 40], stock: [0, 15], description: 'Crisp triangles of malsouka filled with almonds and orange blossom.' },
    { name: 'Preserved lemons', image: 'product-harissa', attr: 'Jar', options: ['350 g', '700 g'], steps: [1, 1.8], price: [7, 14], stock: [3, 40], description: 'Lemons cured in salt for two months; for tajines and salads.' },
  ],
  'handmade-crafts': [
    { name: 'Hand-painted serving plate', image: 'product-nabeul-plate', attr: 'Diameter', options: ['22 cm', '28 cm', '34 cm'], steps: [1, 1.6, 2.3], price: [30, 45], stock: [0, 12], description: 'Glazed earthenware painted with fish, birds or flowers in cobalt and green.' },
    { name: 'Mini ceramic tajine', image: 'product-mini-tajine', attr: 'Colour', options: ['Cobalt', 'Green', 'Ochre'], steps: [1, 1, 1], price: [18, 35], stock: [0, 15], description: 'A small lidded tajine for spices, olives or harissa at the table.' },
    { name: 'Clay water jar', image: 'shop-guellala-pottery', attr: 'Capacity', options: ['2 L', '5 L'], steps: [1, 1.8], price: [25, 40], stock: [0, 10], description: 'Unglazed jar that keeps water cool by evaporation.' },
    { name: 'Olive wood spoon set', image: 'product-mini-tajine', attr: 'Pieces', options: ['3', '5'], steps: [1, 1.5], price: [15, 35], stock: [2, 20], description: 'Spoons carved from fallen olive branches and finished with oil.' },
    { name: 'Alfa grass basket', image: 'shop-kairouan-carpets', attr: 'Size', options: ['Small', 'Large'], steps: [1, 1.7], price: [20, 35], stock: [1, 15], description: 'Coiled alfa basket with leather handles, sturdy enough for the market.' },
    { name: 'Engraved copper tray', image: 'shop-nabeul-pottery', attr: 'Diameter', options: ['30 cm', '45 cm'], steps: [1, 1.9], price: [60, 110], stock: [0, 6], description: 'Hand-chased copper tray with geometric and floral patterns.' },
    { name: 'Ceramic tile set', image: 'product-nabeul-plate', attr: 'Pieces', options: ['4', '12'], steps: [1, 2.7], price: [25, 40], stock: [1, 20], description: 'Hand-painted 10 cm tiles for trivets, splashbacks or framing.' },
    { name: 'Hand-thrown mug pair', image: 'product-mini-tajine', attr: 'Colour', options: ['Cobalt', 'Sand'], steps: [1, 1], price: [22, 40], stock: [0, 12], description: 'Two wheel-thrown mugs with a drip glaze, dishwasher safe.' },
    { name: 'Personalised name plate', image: 'product-nabeul-plate', attr: 'Option', options: ['Standard'], steps: [1], price: [40, 80], stock: [0, 0], madeToOrder: 1, description: 'Painted with the name or message of your choice; ready in ten days.' },
  ],
  'home-decor': [
    { name: 'Mergoum flat-woven rug', image: 'shop-kairouan-carpets', attr: 'Size', options: ['80×150 cm', '120×180 cm', '160×230 cm'], steps: [1, 1.7, 2.8], price: [180, 320], stock: [0, 4], description: 'Wool rug woven with bold geometric bands in natural dyes.' },
    { name: 'Knotted zarbia carpet', image: 'shop-kairouan-carpets', attr: 'Size', options: ['100×150 cm', '150×200 cm'], steps: [1, 1.9], price: [450, 900], stock: [0, 2], madeToOrder: 0.4, description: 'Hand-knotted carpet labelled with the weaver’s name and hours on the loom.' },
    { name: 'Brass lantern', image: 'shop-nabeul-pottery', attr: 'Height', options: ['30 cm', '50 cm'], steps: [1, 1.8], price: [55, 90], stock: [0, 8], description: 'Pierced brass lantern that throws star patterns across the room.' },
    { name: 'Embroidered cushion cover', image: 'product-nabeul-plate', attr: 'Colour', options: ['Indigo', 'Saffron', 'Ivory'], steps: [1, 1, 1], price: [25, 55], stock: [1, 15], description: '45 cm cotton cover with hand embroidery; insert not included.' },
    { name: 'Birdcage lamp', image: 'shop-nabeul-pottery', attr: 'Size', options: ['Small', 'Large'], steps: [1, 1.9], price: [90, 140], stock: [0, 5], description: 'Wrought-iron cage lamp painted white or Sidi Bou Saïd blue.' },
    { name: 'Kilim table runner', image: 'shop-kairouan-carpets', attr: 'Length', options: ['150 cm', '200 cm'], steps: [1, 1.3], price: [45, 80], stock: [1, 10], description: 'Narrow flat-weave runner for a table or a hallway console.' },
    { name: 'Ceramic wall clock', image: 'product-nabeul-plate', attr: 'Option', options: ['Standard'], steps: [1], price: [60, 120], stock: [0, 6], description: 'Hand-painted clock face with a silent quartz movement.' },
    { name: 'Woven floor pouf', image: 'shop-kairouan-carpets', attr: 'Colour', options: ['Natural', 'Terracotta'], steps: [1, 1], price: [70, 150], stock: [0, 6], description: 'Firm pouf in woven wool, filled and ready to use.' },
  ],
  beauty: [
    { name: 'Jasmine essence', image: 'shop-perfume', attr: 'Volume', options: ['10 ml', '30 ml'], steps: [1, 2.6], price: [15, 25], stock: [2, 30], description: 'Concentrated jasmine oil, alcohol-free, in a glass roller bottle.' },
    { name: 'Orange blossom water', image: 'shop-perfume', attr: 'Volume', options: ['250 ml', '500 ml'], steps: [1, 1.8], price: [6, 10], stock: [5, 50], description: 'Distilled from bitter-orange flowers each spring; for skin and pastries.' },
    { name: 'Rose water', image: 'shop-perfume', attr: 'Volume', options: ['250 ml', '500 ml'], steps: [1, 1.8], price: [6, 10], stock: [5, 50], description: 'Gentle toner distilled from Damask roses.' },
    { name: 'Natural henna powder', image: 'shop-gabes-henna', attr: 'Weight', options: ['100 g', '250 g'], steps: [1, 2.2], price: [5, 9], stock: [5, 60], description: 'Finely sifted henna leaves from the Gabès oasis, no additives.' },
    { name: 'Prickly pear seed oil', image: 'shop-perfume', attr: 'Volume', options: ['15 ml', '30 ml'], steps: [1, 1.9], price: [45, 70], stock: [1, 20], description: 'Rare cold-pressed oil; about a tonne of fruit gives one litre.' },
    { name: 'Olive oil soap', image: 'shop-gabes-henna', attr: 'Pack', options: ['1 bar', '4 bars'], steps: [1, 3.5], price: [5, 8], stock: [5, 60], description: 'Cold-process soap cured for six weeks, unscented or with rosemary.' },
    { name: 'Tfal clay mask', image: 'shop-gabes-henna', attr: 'Weight', options: ['200 g', '500 g'], steps: [1, 2.1], price: [8, 12], stock: [5, 40], description: 'Mineral clay used in the hammam to cleanse skin and hair.' },
    { name: 'Amber musk blend', image: 'shop-perfume', attr: 'Volume', options: ['10 ml', '30 ml'], steps: [1, 2.5], price: [20, 30], stock: [1, 25], description: 'Warm amber and white musk, blended in the shop.' },
  ],
  services: [],
}

/**
 * Service templates per category. Shops in the "services" category get 2–3 of them; other shops
 * may offer one. `price: null` means quoted on request. `rules` is a key of SERVICE_HOURS.
 */
export const SERVICES = {
  services: [
    { name: 'Express alterations', duration: 30, price: [10, 20], capacity: 2, rules: 'weekdays', highlights: ['Hems and waists while you wait', 'Pay in store'], description: 'Hems, waist adjustments and sleeve shortening, done the same day.' },
    { name: 'Made-to-measure consultation', duration: 60, price: [30, 50], capacity: 1, rules: 'appointments', highlights: ['Fabric samples', 'Fee deducted from your order'], description: 'Measurements and design advice for a traditional or tailored outfit.' },
    { name: 'Phone screen repair', duration: 60, price: null, capacity: 2, rules: 'weekdays', highlights: ['Original or compatible parts', '3-month warranty'], description: 'Cracked screens and batteries replaced; price depends on the model.' },
    { name: 'Bicycle tune-up', duration: 60, price: [25, 40], capacity: 2, rules: 'weekdays', highlights: ['Brakes and gears adjusted', 'Chain cleaned and oiled'], description: 'A full check of brakes, gears, tyres and chain.' },
    { name: 'Portrait photo session', duration: 45, price: [40, 80], capacity: 1, rules: 'appointments', highlights: ['10 retouched photos', 'Studio or outdoors'], description: 'Portraits for families, graduates or professional profiles.' },
    { name: 'Wedding henna design', duration: 90, price: [40, 80], capacity: 1, rules: 'appointments', highlights: ['Natural henna only', 'Design sketch beforehand'], description: 'Traditional or modern henna patterns for the bride and guests.' },
    { name: 'Small appliance repair', duration: 60, price: null, capacity: 2, rules: 'weekdays', highlights: ['Diagnosis included', 'Quote before repair'], description: 'Kettles, fans, hair dryers and mixers diagnosed and repaired.' },
  ],
  'handmade-crafts': [
    { name: 'Pottery painting class', duration: 90, price: [35, 55], capacity: 6, rules: 'workshops', highlights: ['All materials included', 'Pieces fired and ready in a week'], description: 'Paint your own plate or bowl with traditional glazes.' },
    { name: 'Wheel-throwing introduction', duration: 120, price: [60, 90], capacity: 4, rules: 'workshops', highlights: ['Small groups', 'Apron provided'], description: 'Learn to centre clay and throw your first pots on the wheel.' },
  ],
  'food-grocery': [
    { name: 'Couscous cooking class', duration: 180, price: [70, 110], capacity: 8, rules: 'workshops', highlights: ['Lunch included', 'Recipes to take home'], description: 'Roll couscous by hand and cook a seasonal sauce with the family.' },
    { name: 'Pastry workshop', duration: 120, price: [50, 80], capacity: 6, rules: 'workshops', highlights: ['Box of pastries to take home'], description: 'Shape makroudh and samsa with the bakers.' },
  ],
  beauty: [
    { name: 'Personal perfume blending', duration: 60, price: [40, 70], capacity: 2, rules: 'appointments', highlights: ['30 ml bottle included', 'Formula kept for refills'], description: 'Create a personal blend from jasmine, rose, amber and musk.' },
    { name: 'Henna application', duration: 60, price: [25, 50], capacity: 2, rules: 'appointments', highlights: ['Natural henna', 'Aftercare advice'], description: 'Hands or feet decorated with traditional patterns.' },
  ],
  fashion: [
    { name: 'Jewellery engraving', duration: 45, price: [20, 35], capacity: 1, rules: 'weekdays', highlights: ['Arabic or Latin lettering', 'Ready in 48 hours'], description: 'Names or motifs engraved on rings, bracelets and pendants.' },
    { name: 'Chechia fitting', duration: 30, price: [10, 10], capacity: 1, rules: 'weekdays', highlights: ['Free with any purchase'], description: 'Head measurement and shaping so your chechia fits perfectly.' },
  ],
  'home-decor': [
    { name: 'Rug cleaning pickup', duration: 30, price: null, capacity: 3, rules: 'weekdays', highlights: ['Pickup and delivery', 'Hand-washed'], description: 'We collect, hand-wash and return wool rugs; priced by size.' },
  ],
}

/** Service availability rules: [weekdays, start, end] windows. */
export const SERVICE_HOURS = {
  weekdays: [[[1, 2, 3, 4, 5], '09:00', '12:30'], [[1, 2, 3, 4, 5], '14:30', '18:00'], [[6], '09:00', '13:00']],
  appointments: [[[1, 3, 5, 6], '10:00', '16:00']],
  workshops: [[[6, 0], '10:00', '16:00'], [[3], '15:00', '18:00']],
}

export const FIRST_NAMES = ['Sami', 'Nour', 'Ines', 'Yassine', 'Rim', 'Hela', 'Mehdi', 'Skander', 'Mariem', 'Oumayma', 'Aymen', 'Khalil', 'Salma', 'Wassim', 'Asma', 'Bilel', 'Rania', 'Hamza', 'Emna', 'Firas', 'Sarra', 'Youssef', 'Malek', 'Chaima', 'Anis', 'Dorra', 'Ghassen', 'Lina', 'Walid', 'Yosra', 'Amine', 'Fatma', 'Houssem', 'Nesrine', 'Karim', 'Olfa', 'Tarek', 'Mouna', 'Zied', 'Sonia']
export const LAST_NAMES = ['Jaziri', 'Gharbi', 'Hammami', 'Mansouri', 'Chaabane', 'Ayari', 'Dridi', 'Kefi', 'Sassi', 'Mejri', 'Ferchichi', 'Jlassi', 'Zouari', 'Masmoudi', 'Karray', 'Baccouche', 'Haddad', 'Hamdi', 'Mzoughi', 'Riahi', 'Bouzid', 'Lahmar', 'Tlili', 'Guesmi', 'Chouchane', 'Khemiri', 'Abidi', 'Nasri', 'Saidi', 'Belhadj']

export const STREETS = ['Rue des Jasmins', 'Rue des Orangers', 'Rue de la Liberté', 'Rue des Oliviers', 'Rue de l’Indépendance', 'Rue des Palmiers', 'Rue Ibn Khaldoun', 'Rue de Marseille', 'Rue d’Alger', 'Rue des Roses']

/** Review comments by rating; `{target}` is replaced by "product", "service" or "shop" wording. */
export const REVIEW_COMMENTS = {
  5: ['Beautiful work, exactly as in the photos.', 'Excellent quality and very kind welcome.', 'Parfait, je recommande !', 'Arrived quickly and well packed. Will order again.', 'Even better in person. Thank you!', 'Top qualité, merci beaucoup.', 'Great value for the price.', 'The craftsmanship is outstanding.'],
  4: ['Very good overall, delivery took a little longer than expected.', 'Nice quality, colours slightly different from the photo.', 'Très bien, juste un peu cher.', 'Friendly service and good advice.', 'Good experience, I would come back.'],
  3: ['Correct, but nothing special.', 'Decent quality, packaging could be better.', 'Bien mais l’attente était longue.', 'OK for the price.'],
  2: ['Not what I expected from the description.', 'Had to wait a long time and nobody called back.', 'Quality is average.'],
  1: ['Arrived damaged and the shop did not answer.', 'Very disappointed.', 'The appointment was not respected.'],
}

export const SELLER_REPLIES = ['Thank you for your kind words, see you soon!', 'Merci pour votre confiance !', 'Thank you for the feedback, we will improve the packaging.', 'Sorry for the wait — we have added a second person on Saturdays.', 'Thank you! Please share a photo when it’s on your table.']

export const ORDER_NOTES = ['Please call before delivering.', 'Gift wrapping if possible.', 'Afternoon delivery preferred.', 'Leave with the neighbour if absent.', 'C’est un cadeau, merci de ne pas mettre le prix.']

export const CANCEL_REASONS = {
  customer: ['Ordered by mistake.', 'Found it closer to home.', 'Delivery date no longer suits me.'],
  seller: ['Item out of stock.', 'Unable to deliver to this area this week.', 'Shop closed for a family event.'],
}
export const REJECT_REASONS = ['Out of stock for this size.', 'We do not deliver to this governorate yet.', 'Fully booked at that time.', 'The workshop is closed that day.']
