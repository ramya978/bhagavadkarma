/**
 * ────────────────────────────────────────────────────────────────────────────
 *  CENTRAL SEO CONFIGURATION  (single source of truth)
 * ────────────────────────────────────────────────────────────────────────────
 *  Every public route maps to a unique, intent-matched Title + Meta description,
 *  canonical URL, Open Graph / Twitter card data and JSON-LD schema type.
 *
 *  This file is consumed by:
 *    1. SeoService                      → per-route <head> tags + JSON-LD
 *    2. scripts/generate-seo-files.mjs  → sitemap.xml + llms.txt (build time)
 *    3. SitemapComponent                → human-readable /sitemap page
 *
 *  Keep this file free of `import` statements: the build script loads it
 *  directly with Node's TypeScript type-stripping, so it must be standalone.
 *
 *  IMPORTANT: This is metadata only. It renders NOTHING visible on screen and
 *  never touches component templates or CSS — the existing UI is preserved.
 * ────────────────────────────────────────────────────────────────────────────
 */

/** Canonical production origin — HTTPS, non-www (single canonical host). */
export const SITE_URL = 'https://bhagavadkarma.org';

/** Brand / entity constants — kept identical everywhere (NAP consistency). */
export const SITE = {
  name: 'Bhagavad Karma',
  legalName: 'Bhagavad Karma Charitable Organisation',
  url: SITE_URL,
  logo: `${SITE_URL}/assets/images/logo/bhagavad-karma-logo-512.png`,
  /** 1200×630 JPEG share card used when a page has no specific ogImage. */
  defaultOgImage: `${SITE_URL}/assets/images/og/bhagavad-karma-og-default.jpg`,
  locale: 'en_IN',
  language: 'en-IN',
  /** Brand X/Twitter handle for twitter:site / twitter:creator — replace with
   *  the real, verified handle (or set to '' to omit the tags). */
  /**
   * X/Twitter @handle. EMPTY on purpose: the organisation has no X account
   * yet (Sep 2026). Naming a handle it does not own would credit someone else
   * on every shared link. Fill in once the account exists — the card tags
   * themselves (title, description, image) are always emitted.
   */
  twitterHandle: '',
  telephone: '+91-89040-72335',
  email: 'help@bhagavadkarma.org',
  address: {
    street: 'No 6 CKMR Gardens, New Airport Road',
    locality: 'Bangalore',
    region: 'Karnataka',
    postalCode: '560077',
    country: 'IN',
  },
  /** Google Maps link for the address (same query as the contact-page map). */
  mapUrl: 'https://www.google.com/maps?q=No+6+CKMR+Gardens,+New+Airport+Road,+Bangalore+560077,+Karnataka',
  /**
   * LocalBusiness details that MUST come from the verified Google Business
   * Profile before they are published (wrong coordinates or hours hurt local
   * rankings more than missing ones). Fill in and they are emitted automatically.
   *   geo:          { latitude: 13.0xxxx, longitude: 77.6xxxx }
   *   openingHours: [{ days: ['Monday', …], opens: '09:00', closes: '18:00' }]
   *   priceRange:   '₹₹'   (only if paid services/prices are published)
   */
  local: {
    geo: null as { latitude: number; longitude: number } | null,
    openingHours: [] as { days: string[]; opens: string; closes: string }[],
    priceRange: '',
  },
  /**
   * Verified, brand-owned profile URLs (Google Business Profile, Facebook,
   * Instagram, YouTube, LinkedIn, X, Wikidata …) — emitted as Organization and
   * LocalBusiness "sameAs" on every page. Also uncomment the matching
   * <link rel="me"> tags in src/index.html. Empty until verified — never list
   * profiles the organisation does not control.
   */
  sameAs: [
    'https://www.youtube.com/@bhagavadkarma',
    'https://www.facebook.com/bhagavadkarma/',
    'https://www.instagram.com/bhagavadkarma/',
  ] as string[],
  /** Topics the organisation is an authority on (entity signal for AI engines). */
  knowsAbout: [
    'Spiritual wellness', 'Aura Mechanism', 'Mystic Kriya', 'Meditation', 'Sanatana Dharma',
    'Annadanam', 'De-addiction support', 'Sustainable agriculture', 'Rural development', 'Community welfare',
  ],
  foundingLocation: 'Bangalore, Karnataka, India',
} as const;

/** Founder entity (Person) — facts taken only from the on-site Our Guru page. */
export const FOUNDER = {
  id: `${SITE_URL}/our-guru#swami-bhadraanand`,
  name: 'Swami Bhadraanand',
  honorificPrefix: 'Dr.',
  alternateName: ['Swami Himaval Bhadraanand', 'Swami Himaval Badrananda', 'Swami Himaval Maheshwara Bhadraanand'],
  /** The founder's own website (linked from the Our Guru page). */
  sameAs: ['https://swamiofthesouth.in/'],
  description:
    'Himalayan monk from South India, spiritual guide and founder of Bhagavad Karma, known for aura mechanism, mystic kriya and spiritual lectures rooted in Sanatana Dharma.',
  image: `${SITE_URL}/assets/images/gallery/our-guru/swami-bhadraanand-spiritual-class.webp`,
  award: [
    'Mother Teresa Award',
    'Social Revolutionary Award — Rotary Club of Mumbai (2019)',
    'Doctor of Philosophy — USA (2019)',
    'Unique Times Excellency Award for The Prognosticator (2022)',
  ],
  knowsAbout: [
    'Aura Mechanism', 'Mystic Kriya', 'Sanatana Dharma', 'Spiritual counselling',
    'Meditation', 'Motivational speaking', 'Spiritual lectures',
  ],
  /** Independent press coverage linked from the News page (E-E-A-T / entity). */
  subjectOf: [
    'https://www.deccanherald.com/india/karnataka/kerala-swami-backs-bommai-govt-on-law-and-order-1132531.html',
    'https://newsable.asianetnews.com/south/ascend-of-an-unsung-predictor-in-karnataka-swami-bhadraanand-p96i4e',
    'https://uniquetimes.org/swami-bhadraanand-a-short-story-of-a-hunted-mystic-monk/',
    'https://www.pninews.com/thokku-swami-the-lone-hindu-monk-taking-on-keralas-drug-mafia/',
    'https://www.english.newsperseconds.com/national-news/articles/26233/swami-bhadraanand-is-not-an-ordinary-monk-but-a-siddha-purusha-and-the-successor-to-sree-narayana-guru-tl-jayakanthan/',
  ],
} as const;

/**
 * Site sections (pillars). `path` is the page the section's navigation menu
 * opens — used as the intermediate BreadcrumbList item (Google requires an
 * `item` URL on every crumb except the last).
 */
export const SECTIONS = {
  about: { name: 'About Us', path: '/who-we-are' },
  services: { name: 'Services', path: '/aura-mechanism' },
  actForGood: { name: 'Act for Good', path: '/feed-a-monk' },
  initiatives: { name: 'Initiatives', path: '/agriculture-development' },
  store: { name: 'Store', path: '/allproducts' },
} as const;
export type SectionKey = keyof typeof SECTIONS;

/** Search intent classification (guides copy + internal-link strategy). */
export type SearchIntent = 'informational' | 'navigational' | 'commercial' | 'transactional';

/** schema.org WebPage subtype emitted for the page. */
export type PageType =
  | 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'ProfilePage' | 'ItemPage' | 'CheckoutPage';

export interface SeoEntry {
  /** <title> — lead with primary keyword, unique, ≤ 60 chars. */
  title: string;
  /** <meta name="description"> — compelling, ~150–160 chars, secondary keyword. */
  description: string;
  /** og:description — benefit-led social copy. Falls back to `description`. */
  ogDescription?: string;
  /** twitter:description — shortest copy. Falls back to ogDescription → description. */
  twitterDescription?: string;
  /** Primary + secondary keywords (internal keyword map — NOT emitted as a meta tag). */
  keywords?: string;
  /** Search intent of the page's primary keyword. */
  intent?: SearchIntent;
  /** Page-specific 1200×630 share image (absolute or /assets path). */
  ogImage?: string;
  /** Above-the-fold header background (LCP element) — preloaded in <head>. */
  heroImage?: string;
  /** Alt text for the share image (og:image:alt / twitter:image:alt). */
  ogImageAlt?: string;
  /** og:type — 'website' | 'article' | 'product'. Defaults to 'website'. */
  ogType?: 'website' | 'article' | 'product';
  /** Human-readable breadcrumb label (BreadcrumbList schema). */
  breadcrumb?: string;
  /** Parent section (adds the intermediate breadcrumb crumb). */
  section?: SectionKey;
  /** schema.org WebPage subtype. Defaults to 'WebPage'. */
  pageType?: PageType;
  /** Emits a schema.org Service node (for bookable/offered services). */
  service?: { name: string; serviceType: string };
  /** Q&A pairs for FAQPage JSON-LD — ONLY when the FAQ is visible on the page. */
  faq?: { question: string; answer: string }[];
  /**
   * noindex,follow + excluded from sitemap.xml and llms.txt. Used for
   * duplicate, stateful or not-yet-launched pages.
   */
  noindex?: boolean;
  /** Canonical override (path) when this URL duplicates another page. */
  canonicalPath?: string;
  /** Include in llms.txt under this heading (defaults from section). */
  llmsGroup?: string;
}

/** Fallback used for any route not explicitly listed. */
export const SEO_DEFAULT: SeoEntry = {
  title: 'Bhagavad Karma | Spiritual Wellness Charity, Bangalore',
  description:
    'Bhagavad Karma is a Bangalore-based charitable organisation promoting spiritual awareness, holistic wellness, education and social welfare across India.',
  ogDescription:
    'Discover Bhagavad Karma — spiritual wellness programmes, Vedic wisdom and seva initiatives that uplift lives across India. Begin your inner journey with us.',
  twitterDescription:
    'Spiritual wellness, Vedic wisdom and seva for social good — explore the Bhagavad Karma mission.',
  intent: 'navigational',
  ogType: 'website',
};

/**
 * Home entry. NOTE: the home-page FAQ accordion is currently commented out in
 * home.html, so NO FAQPage schema is emitted (structured data must describe
 * visible content). If the accordion is re-enabled, restore `faq` here with the
 * exact same questions and answers.
 */
const HOME: SeoEntry = {
  ...SEO_DEFAULT,
  ogImage: '/assets/images/og/home.jpg',
  ogImageAlt: 'Bhagavad Karma — spiritual wellness and seva, Bangalore',
};

/**
 * Route path (WITHOUT leading slash) → SEO metadata.
 * Keys must match the non-redirect paths declared in app.routes.ts.
 */
export const SEO_ROUTES: Record<string, SeoEntry> = {
  '': HOME,

  // ── About Us ──────────────────────────────────────────────────────────────
  'who-we-are': {
    title: 'About Bhagavad Karma | Who We Are & Our Mission',
    description:
      'Who we are: the founders, mission and values behind Bhagavad Karma, a Bangalore charitable organisation uniting spiritual awareness and social welfare.',
    ogDescription:
      'The people and purpose behind Bhagavad Karma — how one organisation unites spiritual awareness, education and social welfare into a mission of service.',
    twitterDescription:
      'Meet the people behind Bhagavad Karma: spirituality, education and seva to uplift communities.',
    keywords: 'about bhagavad karma, charitable organisation bangalore, spiritual organisation',
    intent: 'navigational',
    pageType: 'AboutPage',
    breadcrumb: 'Who We Are',
    section: 'about',
    ogImage: '/assets/images/og/who-we-are.jpg',
    heroImage: '/assets/images/banners/who-we-are-banner.webp',
  },
  'our-guru': {
    title: 'Swami Bhadraanand | Our Guru & Founder | Bhagavad Karma',
    description:
      'Meet Swami Bhadraanand, the Himalayan monk who founded Bhagavad Karma — his spiritual journey, awards, predictions and teachings on aura and mystic kriya.',
    ogDescription:
      'From a seer at seven to an award-winning Himalayan monk — read the life and teachings of Swami Bhadraanand, founder of Bhagavad Karma.',
    twitterDescription:
      'The life, awards and teachings of Swami Bhadraanand, founder of Bhagavad Karma.',
    keywords: 'swami bhadraanand, bhagavad karma guru, himalayan monk, spiritual master',
    intent: 'informational',
    ogType: 'article',
    pageType: 'ProfilePage',
    breadcrumb: 'Our Guru',
    section: 'about',
    ogImage: '/assets/images/og/our-guru.jpg',
  },
  wisdom: {
    title: 'Vedic Wisdom & Spiritual Teachings | Bhagavad Karma',
    description:
      'Explore timeless Vedic wisdom and spiritual teachings from Bhagavad Karma — ancient insights on karma, dharma and mindful living for modern seekers.',
    ogDescription:
      'Karma, dharma and mindful living — dive into timeless Vedic wisdom made practical for the modern seeker by Bhagavad Karma.',
    twitterDescription:
      'Timeless Vedic wisdom on karma, dharma and mindful living — curated for today’s seekers.',
    keywords: 'vedic wisdom, spiritual teachings, karma, dharma',
    intent: 'informational',
    ogType: 'article',
    breadcrumb: 'Wisdom',
    section: 'about',
    ogImage: '/assets/images/og/wisdom.jpg',
    heroImage: '/assets/images/banners/wisdom-lotus-meditation-banner.webp',
  },

  // ── Services ──────────────────────────────────────────────────────────────
  'aura-mechanism': {
    title: 'Aura Mechanism & Chakra Balancing | Bhagavad Karma',
    description:
      'Understand the Aura Mechanism at Bhagavad Karma — energy-field assessment and chakra balancing that realign your subtle body for wellbeing and clarity.',
    ogDescription:
      'What does your energy field say about you? Explore aura assessment and chakra balancing with Bhagavad Karma’s Aura Mechanism.',
    twitterDescription: 'Aura assessment and chakra balancing to realign your subtle energy.',
    keywords: 'aura mechanism, aura reading bangalore, chakra balancing, energy field',
    intent: 'commercial',
    breadcrumb: 'Aura Mechanism',
    section: 'services',
    service: { name: 'Aura Mechanism', serviceType: 'Aura assessment and chakra balancing' },
    ogImage: '/assets/images/og/aura-mechanism.jpg',
  },
  'mystic-kriya': {
    title: 'Mystic Kriya Meditation Practices | Bhagavad Karma',
    description:
      'Mystic Kriya at Bhagavad Karma — ancient kriya meditation techniques for inner transformation, heightened awareness and lasting spiritual growth.',
    ogDescription:
      'Awaken deeper awareness with Mystic Kriya — ancient kriya meditation techniques for inner transformation, taught at Bhagavad Karma.',
    twitterDescription: 'Ancient kriya meditation for inner transformation and heightened awareness.',
    keywords: 'mystic kriya, kriya meditation, spiritual practice',
    intent: 'commercial',
    breadcrumb: 'Mystic Kriya',
    section: 'services',
    service: { name: 'Mystic Kriya', serviceType: 'Kriya meditation practice' },
    ogImage: '/assets/images/og/mystic-kriya.jpg',
    heroImage: '/assets/images/banners/mystic-kriya-banner.webp',
  },
  'little-diamonds': {
    title: 'Little Diamonds — Child Wellness Programme | Bhagavad Karma',
    description:
      'Little Diamonds by Bhagavad Karma nurtures childhood wellness and youth empowerment through values, mindfulness and holistic development programmes.',
    ogDescription:
      'Every child shines. Little Diamonds nurtures young minds with values, mindfulness and holistic development — a Bhagavad Karma programme.',
    twitterDescription:
      'Values, mindfulness and holistic growth for children — the Little Diamonds programme.',
    keywords: 'little diamonds, child wellness, youth empowerment',
    intent: 'commercial',
    breadcrumb: 'Little Diamonds',
    section: 'services',
    service: { name: 'Little Diamonds', serviceType: 'Child wellness and development programme' },
    ogImage: '/assets/images/og/little-diamonds.jpg',
    heroImage: '/assets/images/banners/little-diamonds-child-wellness-banner.webp',
  },
  'inner-hush': {
    title: 'Inner Hush — Counselling & Meditation | Bhagavad Karma',
    description:
      'Inner Hush at Bhagavad Karma offers compassionate counselling and guided silence for anxiety, depression, fear and stress, restoring calm and clarity.',
    ogDescription:
      'Step into deep silence. Inner Hush guides you through counselling and meditation that quiet the mind and reveal lasting inner peace.',
    twitterDescription: 'Counselling and guided silence for anxiety, fear and stress.',
    keywords: 'inner hush, counselling for anxiety, meditation, inner peace',
    intent: 'commercial',
    breadcrumb: 'Inner Hush',
    section: 'services',
    service: { name: 'Inner Hush', serviceType: 'Therapeutic counselling and meditation' },
    ogImage: '/assets/images/og/inner-hush.jpg',
    heroImage: '/assets/images/banners/inner-hush-meditation-banner.webp',
  },
  'yogic-elements': {
    title: 'Yogic Elements & Five-Element Balance | Bhagavad Karma',
    description:
      'Yogic Elements at Bhagavad Karma harmonises the five elements through yoga practice, restoring elemental balance for vitality, focus and wellbeing.',
    ogDescription:
      'Earth, water, fire, air and space — balance all five elements through yoga with Bhagavad Karma’s Yogic Elements practice.',
    twitterDescription: 'Harmonise the five elements through yoga for vitality, focus and wellbeing.',
    keywords: 'yogic elements, five elements yoga, pancha bhoota',
    intent: 'informational',
    breadcrumb: 'Yogic Elements',
    section: 'services',
    service: { name: 'Yogic Elements', serviceType: 'Yoga and elemental balance practice' },
    ogImage: '/assets/images/og/yogic-elements.jpg',
    heroImage: '/assets/images/banners/yogic-elements-himalayan-yoga-banner.webp',
  },
  'vedic-food': {
    title: 'Vedic Food & Sattvic Nutrition | Bhagavad Karma',
    description:
      'Vedic Food guidance from Bhagavad Karma — traditional sattvic nutrition and mindful eating that nourish the body and support a calm, sattvic mind.',
    ogDescription:
      'Food that calms the mind — learn sattvic cooking and mindful eating rooted in Vedic tradition with Bhagavad Karma.',
    twitterDescription: 'Sattvic nutrition and mindful eating rooted in Vedic tradition.',
    keywords: 'vedic food, sattvic diet, ayurvedic nutrition',
    intent: 'informational',
    breadcrumb: 'Vedic Food',
    section: 'services',
    service: { name: 'Vedic Food', serviceType: 'Sattvic nutrition guidance' },
    ogImage: '/assets/images/og/vedic-food.jpg',
    heroImage: '/assets/images/banners/vedic-food-sattvic-banner.webp',
  },
  'maha-vashya': {
    title: 'Maha Vashya Shakthi Practices | Bhagavad Karma',
    description:
      'Discover Maha Vashya Shakthi at Bhagavad Karma — sacred practices rooted in spiritual discipline to cultivate positive influence, focus and harmony.',
    ogDescription:
      'Cultivate positive influence, focus and harmony through Maha Vashya Shakthi — sacred discipline taught at Bhagavad Karma.',
    twitterDescription: 'Sacred practices for positive influence, focus and harmony — Maha Vashya Shakthi.',
    keywords: 'maha vashya shakthi, spiritual practice',
    intent: 'informational',
    breadcrumb: 'Maha Vashya Shakthi',
    section: 'services',
    ogImage: '/assets/images/og/maha-vashya.jpg',
    heroImage: '/assets/images/banners/maha-vashya-shakthi-banner.webp',
  },
  'emotional-wellness': {
    title: 'Emotional Wellness & Mindfulness | Bhagavad Karma',
    description:
      'Emotional wellness at Bhagavad Karma: counselling, mindfulness and stress-relief practices to restore inner balance, calm and emotional resilience.',
    ogDescription:
      'Feeling overwhelmed? Bhagavad Karma’s emotional wellness sessions blend counselling, CBT and mindfulness to restore calm and resilience.',
    twitterDescription: 'Counselling, mindfulness and stress relief that restore emotional balance.',
    keywords: 'emotional wellness, mindfulness, stress relief, counselling',
    intent: 'commercial',
    breadcrumb: 'Emotional Wellness',
    section: 'services',
    service: { name: 'Emotional Wellness', serviceType: 'Counselling and mindfulness' },
    ogImage: '/assets/images/og/emotional-wellness.jpg',
    heroImage: '/assets/images/banners/emotional-wellness-banner.webp',
  },
  'physical-wellness': {
    title: 'Physical Wellness & Health Guidance | Bhagavad Karma',
    description:
      'Physical wellness guidance from Bhagavad Karma — holistic health consultations, lifestyle advice and natural practices for a stronger, healthier body.',
    ogDescription:
      'Rebuild strength the natural way — holistic health consultations, lifestyle guidance and sacred practices for a healthier body.',
    twitterDescription: 'Holistic health consultations and natural practices for a stronger body.',
    keywords: 'physical wellness, holistic health, wellness guidance',
    intent: 'commercial',
    breadcrumb: 'Physical Wellness',
    section: 'services',
    service: { name: 'Physical Wellness', serviceType: 'Holistic health consultation' },
    ogImage: '/assets/images/og/physical-wellness.jpg',
    heroImage: '/assets/images/gallery/services/group-yoga-class-ashram.webp',
  },
  'spiritual-wellness': {
    title: 'Spiritual Wellness & Sacred Rituals | Bhagavad Karma',
    description:
      'Spiritual wellness at Bhagavad Karma: aura assessment, sacred rituals and guided practices to deepen inner peace and reconnect with your higher self.',
    ogDescription:
      'Reconnect with your higher self — aura assessment, sacred rituals and guided spiritual practices at Bhagavad Karma.',
    twitterDescription: 'Aura assessment, sacred rituals and guided practices for deep inner peace.',
    keywords: 'spiritual wellness, sacred rituals, homa, inner peace',
    intent: 'commercial',
    breadcrumb: 'Spiritual Wellness',
    section: 'services',
    service: { name: 'Spiritual Wellness', serviceType: 'Spiritual guidance and sacred rituals' },
    ogImage: '/assets/images/og/spiritual-wellness.jpg',
    heroImage: '/assets/images/gallery/services/hands-holding-prayer-mala.webp',
  },
  'therapeutic-wellness': {
    title: 'Therapeutic Wellness & Energy Healing | Bhagavad Karma',
    description:
      'Therapeutic wellness from Bhagavad Karma — energy healing, crystal therapy and restorative practices that soothe body, mind and spirit naturally.',
    ogDescription:
      'Energy healing, crystal therapy, breathwork and Ayurveda — therapeutic care that soothes body, mind and spirit at Bhagavad Karma.',
    twitterDescription: 'Energy healing, crystal therapy and breathwork that restore body, mind and spirit.',
    keywords: 'therapeutic wellness, energy healing, crystal therapy',
    intent: 'commercial',
    breadcrumb: 'Therapeutic Wellness',
    section: 'services',
    service: { name: 'Therapeutic Wellness', serviceType: 'Energy healing and restorative therapy' },
    ogImage: '/assets/images/og/therapeutic-wellness.jpg',
    heroImage: '/assets/images/gallery/services/outdoor-evening-group-meditation.webp',
  },

  // ── Act for Good ──────────────────────────────────────────────────────────
  /** Section hub from the main menu. Same content as /feed-a-monk apart from
   *  the heading, so it points search engines at /feed-a-monk as canonical. */
  'act-for-good': {
    title: 'Act for Good | Bhagavad Karma Seva Initiatives',
    description:
      'Act for Good with Bhagavad Karma — Annadanam seva for monks, dharma protection and community action that turn compassion into everyday practice.',
    ogDescription:
      'Compassion turned into action — explore the ways you can Act for Good with Bhagavad Karma’s seva initiatives.',
    twitterDescription: 'Explore Bhagavad Karma’s Act for Good seva initiatives.',
    intent: 'informational',
    breadcrumb: 'Act for Good',
    section: 'actForGood',
    canonicalPath: '/feed-a-monk',
    ogImage: '/assets/images/og/feed-a-monk.jpg',
    heroImage: '/assets/images/banners/feed-a-monk-annadanam-banner.webp',
  },
  'feed-a-monk': {
    title: 'Feed a Monk — Annadanam Seva | Bhagavad Karma',
    description:
      'Feed a Monk with Bhagavad Karma: support Annadanam seva that offers sattvic meals to monks and sustains a life of monastic discipline and service.',
    ogDescription:
      'One meal sustains a life of prayer. Join Bhagavad Karma’s Annadanam seva and offer sattvic meals to monks devoted to dharma.',
    twitterDescription: 'Offer a sattvic meal to a monk through Annadanam seva — every gift sustains dharma.',
    keywords: 'feed a monk, annadanam seva, donate food to monks',
    intent: 'transactional',
    breadcrumb: 'Feed a Monk',
    section: 'actForGood',
    ogImage: '/assets/images/og/feed-a-monk.jpg',
    heroImage: '/assets/images/banners/feed-a-monk-annadanam-banner.webp',
  },
  'the-vision-in-action-of-bhagavad-karma': {
    title: 'The Vision in Action of Bhagavad Karma | Mission & Goals',
    description:
      'The Vision in Action of Bhagavad Karma — our mission and long-term goals to uplift society through spirituality, seva and sustainable social change.',
    ogDescription:
      'See our vision in action — how Bhagavad Karma turns spirituality and seva into lasting social change across communities.',
    twitterDescription: 'How Bhagavad Karma turns spirituality and seva into lasting social change.',
    keywords: 'bhagavad karma vision, mission, social change',
    intent: 'informational',
    breadcrumb: 'The Vision in Action',
    section: 'actForGood',
    ogImage: '/assets/images/og/the-vision-in-action-of-bhagavad-karma.jpg',
    heroImage: '/assets/images/banners/vision-in-action-banner.webp',
  },
  'support-for-dharma-samrakshana': {
    title: 'Support for Dharma Samrakshana | Bhagavad Karma',
    description:
      'Support for Dharma Samrakshana with Bhagavad Karma — help protect and preserve dharma, sacred traditions and spiritual heritage for generations.',
    ogDescription:
      'Help protect sacred traditions for the generations to come — stand with Bhagavad Karma’s Dharma Samrakshana mission.',
    twitterDescription: 'Stand with the mission to protect dharma, sacred traditions and spiritual heritage.',
    keywords: 'dharma samrakshana, support dharma, preserve traditions',
    intent: 'transactional',
    breadcrumb: 'Support for Dharma Samrakshana',
    section: 'actForGood',
    ogImage: '/assets/images/og/support-for-dharma-samrakshana.jpg',
    heroImage: '/assets/images/banners/dharma-samrakshana-banner.webp',
  },
  'pancha-anga-karma-vruksham': {
    title: 'Pancha-Anga Karma Vruksham | Bhagavad Karma',
    description:
      'Pancha-Anga Karma Vruksham by Bhagavad Karma — the fivefold path of spiritual practice that roots daily life in dharma, seva and conscious action.',
    ogDescription:
      'Five limbs, one rooted life — explore Pancha-Anga Karma Vruksham, Bhagavad Karma’s fivefold path of dharma, seva and conscious action.',
    twitterDescription: 'The fivefold path rooting daily life in dharma and seva — Pancha-Anga Karma Vruksham.',
    keywords: 'pancha anga, karma vruksham, fivefold path',
    intent: 'informational',
    breadcrumb: 'Pancha-Anga Karma Vruksham',
    section: 'actForGood',
    ogImage: '/assets/images/og/pancha-anga-karma-vruksham.jpg',
    heroImage: '/assets/images/banners/pancha-anga-karma-vruksham-banner.webp',
  },

  // ── Initiatives (social impact) ───────────────────────────────────────────
  'agriculture-development': {
    title: 'Agriculture Development Programme | Bhagavad Karma',
    description:
      'Agriculture Development by Bhagavad Karma promotes organic farming, soil health, water conservation and farmer training for resilient rural livelihoods.',
    ogDescription:
      'One field, one farmer, one community at a time — see how Bhagavad Karma cultivates sustainable, climate-resilient agriculture.',
    twitterDescription: 'Organic farming, soil health and farmer training for resilient rural livelihoods.',
    keywords: 'agriculture development ngo, sustainable farming, farmer training india',
    intent: 'informational',
    breadcrumb: 'Agriculture Development',
    section: 'initiatives',
    ogImage: '/assets/images/og/agriculture-development.jpg',
    heroImage: '/assets/images/banners/agriculture-development-banner.webp',
  },
  'de-addiction-programs': {
    title: 'De-Addiction Programs & Recovery Support | Bhagavad Karma',
    description:
      'Bhagavad Karma de-addiction programs combine counselling, mindfulness, spiritual guidance and family support to help people overcome substance abuse.',
    ogDescription:
      'Addiction is not a life sentence. Bhagavad Karma’s de-addiction programs support recovery with counselling, mindfulness and family care.',
    twitterDescription: 'Counselling, mindfulness and family support to overcome addiction.',
    keywords: 'de-addiction programs, addiction recovery support, rehabilitation ngo',
    intent: 'commercial',
    breadcrumb: 'De-Addiction Programs',
    section: 'initiatives',
    ogImage: '/assets/images/og/de-addiction-programs.jpg',
    heroImage: '/assets/images/banners/de-addiction-programs-banner.webp',
  },
  'environment-protection': {
    title: 'Environment Protection Initiatives | Bhagavad Karma',
    description:
      'Environment protection at Bhagavad Karma: tree plantation drives, water conservation and ecosystem restoration that build greener, healthier communities.',
    ogDescription:
      'Tree plantation, water conservation and ecosystem restoration — see how Bhagavad Karma protects nature for future generations.',
    twitterDescription: 'Tree plantation and water conservation drives building greener communities.',
    keywords: 'environment protection ngo, tree plantation drive, water conservation',
    intent: 'informational',
    breadcrumb: 'Environment Protection',
    section: 'initiatives',
    ogImage: '/assets/images/og/environment-protection.jpg',
    heroImage: '/assets/images/banners/environment-protection-banner.webp',
  },
  'farmer-support': {
    title: 'Farmer Support Initiatives | Bhagavad Karma',
    description:
      'Farmer support from Bhagavad Karma — practical assistance, eco-friendly farming methods, training and resources that help farming families thrive.',
    ogDescription:
      'Standing with those who feed us — Bhagavad Karma empowers farmers with resources, training and sustainable practices.',
    twitterDescription: 'Empowering farmers with training, resources and sustainable practices.',
    keywords: 'farmer support ngo, help farmers india, sustainable agriculture',
    intent: 'informational',
    breadcrumb: 'Farmer Support',
    section: 'initiatives',
    ogImage: '/assets/images/og/farmer-support.jpg',
    heroImage: '/assets/images/banners/farmer-support-banner.webp',
  },
  'livelihood-for-all': {
    title: 'Livelihood for All: Skill Development | Bhagavad Karma',
    description:
      'Livelihood for All by Bhagavad Karma offers skill development, vocational training and entrepreneurship support for youth, women and artisans.',
    ogDescription:
      'Earning with dignity — Bhagavad Karma’s Livelihood for All builds skills, confidence and economic independence.',
    twitterDescription: 'Skill development and livelihood support for youth, women and artisans.',
    keywords: 'livelihood programme, skill development ngo, vocational training',
    intent: 'informational',
    breadcrumb: 'Livelihood for All',
    section: 'initiatives',
    ogImage: '/assets/images/og/livelihood-for-all.jpg',
    heroImage: '/assets/images/banners/livelihood-for-all-banner.webp',
  },
  'rural-self-sufficiency': {
    title: 'Rural Self-Sufficiency Programmes | Bhagavad Karma',
    description:
      'Rural self-sufficiency at Bhagavad Karma: sustainable agriculture, renewable energy, water conservation and village enterprises for self-reliant villages.',
    ogDescription:
      'The strength of a nation lies in its villages — see how Bhagavad Karma builds self-reliant, sustainable rural communities.',
    twitterDescription: 'Building self-reliant villages through sustainable farming and local enterprise.',
    keywords: 'rural self-sufficiency, village development ngo, rural empowerment',
    intent: 'informational',
    breadcrumb: 'Rural Self-Sufficiency',
    section: 'initiatives',
    ogImage: '/assets/images/og/rural-self-sufficiency.jpg',
    heroImage: '/assets/images/banners/rural-self-sufficiency-banner.webp',
  },
  'community-well-being': {
    title: 'Community Well-Being Initiatives | Bhagavad Karma',
    description:
      'Community well-being at Bhagavad Karma: legal aid, health and mental-wellness programmes, disaster relief and welfare for women, children and seniors.',
    ogDescription:
      'No one left behind — see how Bhagavad Karma’s community well-being initiatives build healthier, safer, compassionate communities.',
    twitterDescription: 'Legal aid, wellness and relief building healthier, safer communities.',
    keywords: 'community well-being, community welfare ngo, legal aid awareness',
    intent: 'informational',
    breadcrumb: 'Community Well-Being',
    section: 'initiatives',
    ogImage: '/assets/images/og/community-well-being.jpg',
    heroImage: '/assets/images/banners/community-well-being-banner.webp',
  },
  /** Hidden from navigation; content duplicates Farmer Support (and its H1 reads
   *  "Farmer support"), so it is kept out of the index to avoid cannibalisation. */
  'social-support': {
    title: 'Community Social Support | Bhagavad Karma',
    description:
      'Community social support from Bhagavad Karma — compassionate outreach and relief that uplifts vulnerable families and strengthens local communities.',
    intent: 'informational',
    breadcrumb: 'Social Support',
    section: 'initiatives',
    noindex: true,
    heroImage: '/assets/images/banners/social-support-women-farmers-banner.webp',
  },

  // ── Utility / Conversion ─────────────────────────────────────────────────
  news: {
    title: 'News, Interviews & Media Coverage | Bhagavad Karma',
    description:
      'Press coverage, interviews and video updates about Bhagavad Karma and Swami Bhadraanand from Deccan Herald, Asianet Newsable, Unique Times and more.',
    ogDescription:
      'Interviews, press features and live coverage — catch up on Bhagavad Karma and Swami Bhadraanand in the media.',
    twitterDescription: 'Press coverage and interviews featuring Bhagavad Karma and Swami Bhadraanand.',
    keywords: 'bhagavad karma news, swami bhadraanand interview, media coverage',
    intent: 'informational',
    pageType: 'CollectionPage',
    breadcrumb: 'News',
    ogImage: '/assets/images/og/news.jpg',
  },
  contact: {
    title: 'Contact Bhagavad Karma | New Airport Road, Bangalore',
    description:
      'Contact Bhagavad Karma at No 6 CKMR Gardens, New Airport Road, Bangalore 560077. Call +91 89040 72335 or email help@bhagavadkarma.org to plan a visit.',
    ogDescription:
      'Questions, visits or collaborations — reach the Bhagavad Karma team in Bangalore by phone, email or in person.',
    twitterDescription: 'Reach Bhagavad Karma in Bangalore — call +91 89040 72335 or email help@bhagavadkarma.org.',
    keywords: 'contact bhagavad karma, spiritual centre bangalore, new airport road',
    intent: 'transactional',
    pageType: 'ContactPage',
    breadcrumb: 'Contact',
    ogImage: '/assets/images/og/contact.jpg',
    heroImage: '/assets/images/banners/contact-us-banner.webp',
  },
  appointment: {
    title: 'Book a Spiritual Wellness Appointment | Bhagavad Karma',
    description:
      'Book an appointment with Bhagavad Karma in Bangalore to schedule an aura, counselling or spiritual wellness session at a date and time that suits you.',
    ogDescription:
      'Ready for guidance? Book a spiritual wellness session or consultation with Bhagavad Karma at a time that suits you.',
    twitterDescription: 'Book your spiritual wellness session or consultation with Bhagavad Karma.',
    keywords: 'book spiritual consultation bangalore, wellness appointment',
    intent: 'transactional',
    breadcrumb: 'Book Appointment',
    ogImage: '/assets/images/og/appointment.jpg',
    heroImage: '/assets/images/banners/book-appointment-banner.webp',
  },
  member: {
    title: 'Become a Member | Bhagavad Karma Spiritual Community',
    description:
      'Become a member of the Bhagavad Karma community. Join our spiritual family to access programmes, events and a supportive path of seva and growth.',
    ogDescription:
      'Join a community walking the path together — become a Bhagavad Karma member and access programmes, events and seva.',
    twitterDescription: 'Become a Bhagavad Karma member — programmes, events and a path of seva and growth.',
    keywords: 'become a member, spiritual community bangalore, membership',
    intent: 'transactional',
    breadcrumb: 'Become a Member',
    ogImage: '/assets/images/og/member.jpg',
    heroImage: '/assets/images/banners/become-a-member-banner.webp',
  },
  donation: {
    title: 'Donate to Bhagavad Karma | Support Seva & Social Welfare',
    description:
      'Donate online to Bhagavad Karma and support Annadanam, spiritual education, farmer support and community welfare programmes across India. Pay via Razorpay.',
    ogDescription:
      'Your generosity powers education, seva and social welfare — donate to Bhagavad Karma and help uplift communities across India.',
    twitterDescription: 'Support spiritual education and social welfare — donate to Bhagavad Karma.',
    keywords: 'donate to ngo india, donate online charity, seva donation',
    intent: 'transactional',
    breadcrumb: 'Donation',
    ogImage: '/assets/images/og/donation.jpg',
  },
  sitemap: {
    title: 'Sitemap — All Pages & Services | Bhagavad Karma',
    description:
      'Browse the complete Bhagavad Karma sitemap — a clear overview of every page across our spiritual services, social initiatives and community resources.',
    ogDescription: 'Find any page fast — the full map of Bhagavad Karma’s services, initiatives and resources.',
    twitterDescription: 'The complete map of Bhagavad Karma’s pages, services and initiatives.',
    keywords: 'sitemap, site navigation',
    intent: 'navigational',
    pageType: 'CollectionPage',
    breadcrumb: 'Sitemap',
    heroImage: '/assets/images/banners/sitemap-banner.webp',
  },

  // ── Store (hidden from navigation — not yet launched) ─────────────────────
  // noindex until the store is launched: remove `noindex` to publish.
  'store/skincare': {
    title: 'Herbal Skincare Store | Bhagavad Karma',
    description:
      'Shop herbal and natural skincare essentials from Bhagavad Karma — pure, wellness-focused products crafted to nourish and protect your skin.',
    intent: 'transactional',
    ogType: 'product',
    pageType: 'CollectionPage',
    breadcrumb: 'Skincare',
    section: 'store',
    noindex: true,
  },
  'store-details': {
    title: 'Product Details | Bhagavad Karma Store',
    description:
      'View detailed product information, ingredients and pricing for Bhagavad Karma wellness and skincare products before you buy with confidence.',
    intent: 'transactional',
    ogType: 'product',
    pageType: 'ItemPage',
    breadcrumb: 'Product Details',
    section: 'store',
    noindex: true,
  },
  allproducts: {
    title: 'All Wellness Products | Bhagavad Karma Store',
    description:
      'Browse the complete collection of Bhagavad Karma wellness and skincare products — natural, herbal essentials for holistic everyday wellbeing.',
    intent: 'commercial',
    ogType: 'product',
    pageType: 'CollectionPage',
    breadcrumb: 'All Products',
    section: 'store',
    noindex: true,
  },

  // ── Not found ─────────────────────────────────────────────────────────────
  '404': {
    title: 'Page Not Found | Bhagavad Karma',
    description:
      'The page you were looking for could not be found. Explore Bhagavad Karma’s spiritual wellness services, initiatives and ways to get involved.',
    breadcrumb: 'Page Not Found',
    noindex: true,
  },
  '**': {
    title: 'Page Not Found | Bhagavad Karma',
    description:
      'The page you were looking for could not be found. Explore Bhagavad Karma’s spiritual wellness services, initiatives and ways to get involved.',
    breadcrumb: 'Page Not Found',
    noindex: true,
  },
};

/** Normalise a router URL to a SEO_ROUTES key ('' = home). */
export function routeKey(url: string): string {
  return (url.split('?')[0].split('#')[0] || '/').replace(/^\/+|\/+$/g, '');
}

/**
 * Resolve an SeoEntry for a given router URL.
 * Strips query/fragment, normalises slashes and falls back to the not-found
 * entry for unknown paths (they render the NotFound page via the `**` route).
 */
export function resolveSeo(url: string): SeoEntry {
  const key = routeKey(url);
  if (SEO_ROUTES[key]) return SEO_ROUTES[key];
  if (key.startsWith('store/')) return SEO_ROUTES['store/skincare'];
  return SEO_ROUTES['**'];
}
