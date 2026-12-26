import type { Product, SiteContent } from '../types.ts';

export const APP_SLUG = 'seriallharry';
export const ORDER_PREFIX = 'SH-ORD-';
export const QUOTE_PREFIX = 'SH-QTE-';

export const CATALOG_CATEGORIES: string[] = [
  'Character Figures',
  'Diorama Scenes',
  'Prop Replicas',
  'House Editions',
  'Magical Creatures',
  'Display Cases',
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  businessName: 'SeriallHarry',
  wordmarkPart1: 'Seriall',
  wordmarkPart2: 'Harry',
  wordmarkPart3: '',
  locationLine: 'London, England · Worldwide Insured Collector Dispatch',
  serviceArea: 'London, Leavesden, Watford, Oxford, Edinburgh & Worldwide',
  phone: '+44 20 7946 0934',
  email: 'atelier@seriallharry.com',
  socialUrl: 'https://instagram.com/seriallharry',
  socialHandle: '@seriallharry',
  operatingHours: 'Mon–Sat 09:00–19:00 GMT',
  currencySymbol: '£',
  freeShippingThreshold: 250,
  standardShippingFee: 18,
  paymentNote: 'Insured courier dispatch or studio collection in London. Pay on confirmation or card invoice.',
  heroHeadline: 'New Series Figures & Wizarding Collector Editions',
  heroSubtitle:
    'Hand-sculpted 1:6 resin characters, illuminated Diagon Alley dioramas, turned holly wands, and custom display builds crafted for the new Harry Potter television era.',
  heroTagline: 'London Collector Atelier · Season One Archive',
  heroPrimaryCta: 'Explore Catalog',
  heroSecondaryCta: 'Custom Commission',
  heroMediaMode: 'showcase',
  heroImageUrl: '/src/assets/images/figure_harry_series_collector_1798291362684.jpg',
  heroVideoUrl: '',
  advantages: [
    {
      index: '01',
      title: 'Series-Accurate Sculpting',
      description:
        'Digital ZBrush master sculpts referencing new-series costume drapery, stonework, and prop geometry down to 0.05 mm.',
    },
    {
      index: '02',
      title: 'Cold-Cast Polystone & Brass',
      description:
        'High-density archival resin, weighted metal hardware, and tailored miniature wool robes built for decades of display.',
    },
    {
      index: '03',
      title: 'Hand-Layered Patina',
      description:
        'Multi-stage airbrush skin tones, dry-brushed masonry, and UV-sealed clear coats finished individually in our London studio.',
    },
    {
      index: '04',
      title: 'Numbered Foam-Vault Dispatch',
      description:
        'Laser-cut protective flight foam, engraved brass edition plaque, and tracked worldwide courier insurance on every parcel.',
    },
  ],
  catalogHeading: 'Season One Collector Catalog',
  catalogSubheading:
    'Limited-run character figures, architectural scenes, and prop replicas cast to order in our studio.',
  processHeading: 'From Studio Cast to Your Display Shelf',
  processSubheading:
    'Every edition follows a controlled four-stage production workflow with photo verification before dispatch.',
  processSteps: [
    {
      step: '01',
      title: 'Select Edition or Custom Scope',
      description:
        'Choose a numbered catalog figure, pick your finish tier and lighting pack, or submit a bespoke episode scene request.',
    },
    {
      step: '02',
      title: 'Precision Cast & Hand Assembly',
      description:
        'High-resolution resin parts are vacuum-cast, pinned with stainless steel rods, and dry-fitted to the stone plinth.',
    },
    {
      step: '03',
      title: 'Atelier Painting & Inspection',
      description:
        'Artists apply layered washes, fabric weathering, and recessed LED wiring, then send studio approval photos.',
    },
    {
      step: '04',
      title: 'Vault Packaging & Tracking',
      description:
        'Packed in custom-milled dual-density foam with your numbered certificate and tracked end-to-end by order code.',
    },
  ],
  standardsHeading: 'Collector Atelier Standards',
  standards: [
    {
      title: 'Numbered Certificate of Craft',
      detail: 'Every figure and diorama includes a laser-etched edition number matching its studio ledger record.',
    },
    {
      title: 'Transit Breakage Replacement',
      detail: 'Full 100% replacement guarantee on any component damaged in insured courier transit within 14 days of delivery.',
    },
    {
      title: 'Archival UV-Resistant Pigments',
      detail: 'Museum-grade acrylic lacquers and UV-filtering display cases prevent yellowing under indoor lighting.',
    },
  ],
  calculatorHeading: 'Custom Commission Cost Estimator',
  calculatorSubheading:
    'Configure scale, scene complexity, paint grade, and illumination to get an instant studio estimate range.',
  trackerHeading: 'Track Your Studio Order',
  trackerSubheading:
    'Enter your SeriallHarry order code to inspect current casting, painting, and courier status.',
  footerTagline:
    'Independent London collector studio crafting limited-edition figures, dioramas, and archival display hardware for the new Harry Potter series.',
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-harry-year-one',
    slug: 'harry-year-one-series-figure',
    title: 'Harry — Year One Series 1:6 Figure',
    category: 'Character Figures',
    shortDescription:
      'Hand-painted 1:6 scale resin figure with tailored wool cloak, wire-framed spectacles, snowy owl companion, and gothic archway base.',
    fullDescription:
      'Our flagship Season One release captures Harry at the Hogwarts courtyard threshold. Cast in heavyweight cold-cast polystone with genuine woven miniature wool outerwear, turned walnut wand, detachable magnetic owl companion, and a moss-weathered stone archway plinth.',
    imageUrl: '/src/assets/images/figure_harry_series_collector_1798291362684.jpg',
    badge: 'Edition of 250',
    basePrice: 285,
    maxBasePrice: 420,
    turnaround: '5–8 business days',
    inStock: true,
    sortOrder: 1,
    specs: [
      'Scale: 1:6 (Height 31.5 cm including stone archway plinth)',
      'Material: Cold-cast archival polystone + tailored wool cloak',
      'Includes magnetic snowy owl figure and turned miniature wand',
      'Individually numbered brushed-brass base plate',
    ],
    variants: [
      {
        id: 'var-harry-collector',
        label: 'Collector Edition (Standard Archway)',
        sku: 'SH-FIG-001-C',
        minPrice: 285,
        maxPrice: 310,
        turnaround: '5–8 business days',
      },
      {
        id: 'var-harry-artisan',
        label: 'Artisan Paint + Glass Eyes Upgrade',
        sku: 'SH-FIG-001-A',
        minPrice: 345,
        maxPrice: 375,
        turnaround: '8–12 business days',
      },
      {
        id: 'var-harry-museum',
        label: 'Museum Bundle (With Acrylic Halo Case)',
        sku: 'SH-FIG-001-M',
        minPrice: 395,
        maxPrice: 420,
        turnaround: '10–14 business days',
      },
    ],
  },
  {
    id: 'prod-diagon-alley-diorama',
    slug: 'diagon-alley-illuminated-diorama',
    title: 'Diagon Alley — Illuminated Collector Diorama',
    category: 'Diorama Scenes',
    shortDescription:
      'Crooked timber-framed apothecary and wand shopfronts with warm 2700K micro-LED lanterns on a beveled gallery plinth.',
    fullDescription:
      'Engineered from 48 hand-fitted resin architectural casts, this tabletop Diagon Alley vignette features hand-glazed apothecary windows, miniature potion shelving, mossy slate shingles, and warm USB-C dimmable micro-LED shopfront lanterns.',
    imageUrl: '/src/assets/images/diorama_diagon_alley_illuminated_1798291362787.jpg',
    badge: 'Illuminated LED',
    basePrice: 360,
    maxBasePrice: 540,
    turnaround: '7–12 business days',
    inStock: true,
    sortOrder: 2,
    specs: [
      'Footprint: 36 × 24 × 29 cm on matte obsidian bevel plinth',
      'Lighting: Concealed USB-C warm 2700K flicker-free LED circuit',
      '48 hand-painted architectural and prop micro-elements',
      'Magnetic cobblestone slots compatible with 1:12 figures',
    ],
    variants: [
      {
        id: 'var-diagon-standard',
        label: 'Standard Illuminated Scene',
        sku: 'SH-DIO-002-S',
        minPrice: 360,
        maxPrice: 390,
        turnaround: '7–12 business days',
      },
      {
        id: 'var-diagon-trio',
        label: 'Deluxe With 3 Mini Cobblestone Figures',
        sku: 'SH-DIO-002-D',
        minPrice: 440,
        maxPrice: 480,
        turnaround: '10–15 business days',
      },
      {
        id: 'var-diagon-cased',
        label: 'Archival Case + Dimmer Controller',
        sku: 'SH-DIO-002-M',
        minPrice: 510,
        maxPrice: 540,
        turnaround: '12–16 business days',
      },
    ],
  },
  {
    id: 'prod-ollivander-wand-stand',
    slug: 'ollivander-series-wand-brass-stand',
    title: 'Series Edition Holly Wand & Brass Cradle',
    category: 'Prop Replicas',
    shortDescription:
      'Lathe-turned seasoned dark holly wood replica with carved botanical grip, weighted antique brass pommel, and steel stand.',
    fullDescription:
      'Turned on a precision wood lathe from seasoned dark holly and finished with hand-rubbed beeswax oil. The botanical scroll handle is deeply relief-carved and balanced with a solid hammered-brass pommel, presented on a matte black steel and brushed brass display cradle.',
    imageUrl: '/src/assets/images/prop_ollivander_wand_stand_1798291362808.jpg',
    badge: 'Hand-Turned Wood',
    basePrice: 145,
    maxBasePrice: 235,
    turnaround: '3–5 business days',
    inStock: true,
    sortOrder: 3,
    specs: [
      'Length: 35.5 cm (14 inches), balanced center of mass',
      'Core Handle: Solid seasoned wood + cast antique brass pommel',
      'Stand: CNC-milled matte steel base with solid brass forks',
      'Delivered in archival linen presentation box',
    ],
    variants: [
      {
        id: 'var-wand-holly',
        label: 'Holly & Brass Pommel + Desk Cradle',
        sku: 'SH-PRP-003-H',
        minPrice: 145,
        maxPrice: 160,
        turnaround: '3–5 business days',
      },
      {
        id: 'var-wand-engraved',
        label: 'Custom Initials Plaque + Velvet Box',
        sku: 'SH-PRP-003-E',
        minPrice: 185,
        maxPrice: 205,
        turnaround: '5–7 business days',
      },
      {
        id: 'var-wand-wall',
        label: 'Dual Wall-Mount & Desk Collector Set',
        sku: 'SH-PRP-003-W',
        minPrice: 215,
        maxPrice: 235,
        turnaround: '6–8 business days',
      },
    ],
  },
  {
    id: 'prod-house-heraldry-set',
    slug: 'four-houses-heraldry-pedestal-set',
    title: 'Four Houses Archival Heraldry Pedestal Set',
    category: 'House Editions',
    shortDescription:
      'Four cast-bronze and deep cobalt enamel crest medallions on a stepped slate plinth celebrating the new series heraldry.',
    fullDescription:
      'Inspired by the refined medieval heraldry introduced in the new series, this set unites all four Hogwarts house crests in weighty antique-patinated bronze over kiln-cured cobalt enamel, staged on a tiered solid slate architectural riser.',
    imageUrl: '/src/assets/images/house_heraldry_pedestal_set_1798291363882.jpg',
    badge: 'Complete 4-Crest Set',
    basePrice: 195,
    maxBasePrice: 295,
    turnaround: '4–6 business days',
    inStock: true,
    sortOrder: 4,
    specs: [
      'Medallions: 78 mm diameter, solid cast zinc-bronze alloy',
      'Finish: Hand-burnished antique bronze with deep enamel fill',
      'Plinth: Stepped natural dark slate (34 × 11 × 6 cm)',
      'Magnetic rear mounts allow wall or pedestal staging',
    ],
    variants: [
      {
        id: 'var-house-cobalt',
        label: 'Midnight Cobalt Enamel Edition',
        sku: 'SH-HSE-004-C',
        minPrice: 195,
        maxPrice: 215,
        turnaround: '4–6 business days',
      },
      {
        id: 'var-house-traditional',
        label: 'Four-House Traditional Enamel Colors',
        sku: 'SH-HSE-004-T',
        minPrice: 225,
        maxPrice: 245,
        turnaround: '5–7 business days',
      },
      {
        id: 'var-house-framed',
        label: 'Shadowbox Wall Frame + Slate Plinth',
        sku: 'SH-HSE-004-F',
        minPrice: 270,
        maxPrice: 295,
        turnaround: '7–9 business days',
      },
    ],
  },
  {
    id: 'prod-fawkes-phoenix-bust',
    slug: 'fawkes-phoenix-flame-crest-bust',
    title: 'Fawkes the Phoenix — Flame-Crest Resin Bust',
    category: 'Magical Creatures',
    shortDescription:
      'Individually feathered crimson and burnished-gold resin bust with translucent amber tail plumes on a matte obsidian cube.',
    fullDescription:
      'Sculpted in dynamic half-turn posture for Dumbledore’s study collection, Fawkes pairs opaque metallic-gold and crimson breast plumage with translucent tinted-amber resin tail feathers that catch ambient room light.',
    imageUrl: '/src/assets/images/creature_phoenix_resin_bust_1798291366184.jpg',
    badge: 'Translucent Resin',
    basePrice: 240,
    maxBasePrice: 350,
    turnaround: '6–9 business days',
    inStock: true,
    sortOrder: 5,
    specs: [
      'Height: 27 cm including matte obsidian pedestal cube',
      'Tail Plumes: Semi-translucent amber & ruby tinted resin',
      'Finish: Hand-burnished metallic leaf & layered acrylic washes',
      'Weighted felt-lined base prevents shelf vibration',
    ],
    variants: [
      {
        id: 'var-phoenix-standard',
        label: 'Standard Obsidian Plinth',
        sku: 'SH-CRT-005-S',
        minPrice: 240,
        maxPrice: 265,
        turnaround: '6–9 business days',
      },
      {
        id: 'var-phoenix-lit',
        label: 'Under-Lit Ember Plinth (USB-C)',
        sku: 'SH-CRT-005-L',
        minPrice: 295,
        maxPrice: 320,
        turnaround: '8–11 business days',
      },
      {
        id: 'var-phoenix-signed',
        label: 'Sculptor-Signed Master Proof',
        sku: 'SH-CRT-005-M',
        minPrice: 330,
        maxPrice: 350,
        turnaround: '10–14 business days',
      },
    ],
  },
  {
    id: 'prod-museum-display-case',
    slug: 'obsidian-museum-led-display-case',
    title: 'Obsidian Museum Acrylic Case with Halo LED',
    category: 'Display Cases',
    shortDescription:
      'UV-filtering 5 mm optical acrylic vitrine over a CNC-anodized black aluminum plinth with recessed halo illumination.',
    fullDescription:
      'Purpose-built for 1:6 scale figures, busts, and dioramas. Flame-polished 5 mm museum acrylic blocks 98% of UV radiation while a recessed perimeter LED strip inside the chamfered aluminum base bathes your collectible in museum-grade 95+ CRI light.',
    imageUrl: '/src/assets/images/display_case_museum_led_1798291364890.jpg',
    badge: '98% UV Filter',
    basePrice: 125,
    maxBasePrice: 245,
    turnaround: '2–4 business days',
    inStock: true,
    sortOrder: 6,
    specs: [
      'Glass-clear 5 mm optical cast acrylic with seamless miter joints',
      'Base: Bead-blasted anodized aluminum with touch dimmer',
      'CRI 95+ perimeter LED (Warm 3000K / Neutral 4500K switch)',
      'Magnetic lift-off dust seal for effortless staging',
    ],
    variants: [
      {
        id: 'var-case-bust',
        label: 'Cube Medium (28 × 28 × 32 cm)',
        sku: 'SH-DSP-006-M',
        minPrice: 125,
        maxPrice: 140,
        turnaround: '2–4 business days',
      },
      {
        id: 'var-case-figure',
        label: '1:6 Tall Vitrine (30 × 30 × 44 cm)',
        sku: 'SH-DSP-006-T',
        minPrice: 165,
        maxPrice: 185,
        turnaround: '3–5 business days',
      },
      {
        id: 'var-case-diorama',
        label: 'Wide Diorama Vitrine (44 × 32 × 36 cm)',
        sku: 'SH-DSP-006-W',
        minPrice: 215,
        maxPrice: 245,
        turnaround: '4–6 business days',
      },
    ],
  },
];
