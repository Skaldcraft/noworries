// English site content for phase 1.
// This is a cultural adaptation for US/Canada shoppers, not a translation of
// the Spanish site. Adding a profile means editing data only.

import { hasAffiliateTag } from '../lib/affiliate-config.js';

export const ENGLISH_AFFILIATE_DISCLOSURE_TOKEN = '{{affiliate_disclosure}}';

export const ENGLISH_SITE_COPY = {
  home: {
    metaTitle: 'Practical gift ideas by person and budget | NoWorries',
    metaDescription: 'Straight answers for gifts under $15, last-minute gifts, and gifts that don’t look last-minute. Pick a person and a budget, then choose.',
    h1: 'Find a gift without the guessing',
    intro: 'Tell us who you’re shopping for and what you want to spend. We show a short list you can actually use — no scrolling through hundreds of random “gift guides.”',
    // Required wording once real affiliate links are live.
    disclosure: 'As an Amazon Associate, NoWorries earns from qualifying purchases. Prices and availability can change; check the price on Amazon before you buy.',
    // Used while US/CA tags are missing: no affiliate relationship to disclose.
    disclosurePreAffiliate: 'Product details are for reference only. We do not use affiliate links yet; check the retailer for current price and availability.',
  },
  budgetLabels: {
    all: 'All budgets',
    under15: 'Under $15',
    '15-35': '$15–$35',
    '35-70': '$35–$70',
    '70-150': '$70–$150',
  },
  marketLabels: {
    us: 'United States · USD',
    ca: 'Canada · CAD',
  },
};

export const ENGLISH_PROFILES = {
  mom: {
    slug: 'mom',
    canonicalPath: '/profile/mom/',
    spanishSlug: 'mama',
    emoji: '👩',
    title: 'Gifts for Mom',
    metaTitle: 'Gifts for Mom: ideas by budget | NoWorries',
    metaDescription: 'Practical gift ideas for Mom — things she’ll use, not another chore. Browse by budget, from under $15 to $70–$150, for birthdays, Mother’s Day and Christmas.',
    introParagraphs: [
      'What usually works for Mom is something for her, not for the house: a small comfort she wouldn’t buy herself, a better version of something she uses daily, or a personal detail that shows you paid attention.',
      'Skip generic kitchen tools, cleaning products, clothes in a guessed size, and anything that needs setup or a learning curve. If she says she wants nothing, choose something she can use the same day and doesn’t have to store.',
      'Under $15 works for a thoughtful add-on. $15–$35 is the easiest range to get right without overspending. $35–$70 is where you can pick something she’ll use often; $70–$150 only makes sense for a lasting upgrade. Use the budget filter below.',
    ],
    relatedLinks: [
      { href: '/profile/wellness-self-care/', label: 'Wellness & self-care gifts' },
      { href: '/profile/baby-shower-new-parents/', label: 'New parent gifts' },
    ],
    productIds: [
      'en-mom-under15-crochet-heart-planter',
      'en-mom-under15-lip-balm-set',
      'en-mom-15-35-necklace',
      'en-mom-15-35-spa-kit',
      'en-mom-35-70-blanket',
      'en-mom-35-70-bracelet',
      'en-mom-70-150-photo-crystal',
    ],
  },
  'pet-lovers': {
    slug: 'pet-lovers',
    canonicalPath: '/profile/pet-lovers/',
    spanishSlug: 'amantes-de-los-animales',
    emoji: '🐾',
    title: 'Gifts for Pet Lovers',
    metaTitle: 'Gifts for Pet Lovers: dog and cat ideas by budget | NoWorries',
    metaDescription: 'Gift ideas for dog and cat people: grooming tools, travel bowls, washable beds and cooling mats. Filter by budget in USD or CAD.',
    introParagraphs: [
      'For a dog or cat person, the useful gift is the one that becomes part of the daily routine: a brush that makes shedding manageable, a bed that wipes clean, a cooling mat in summer, or bowls that fold into a pocket for walks.',
      'Avoid cheap toys that split on first use, pet clothes in a guessed size, and anything that needs an app or constant charging. If you don’t know the animal, stick to care and walking gear rather than a product built for one breed or coat type.',
      'Under $15 is enough for a small care upgrade. $15–$35 is the widest range for beds, cooling gear and walk accessories. This phase-1 selection has no pet gifts above $35, so don’t stretch the budget just to fill the box.',
    ],
    relatedLinks: [
      { href: '/profile/wellness-self-care/', label: 'Wellness gifts for their home' },
      { href: '/profile/mom/', label: 'Gifts for Mom' },
    ],
    productIds: [
      'en-pets-under15-steam-brush',
      'en-pets-under15-foldable-bowls',
      'en-pets-15-35-washable-bed',
      'en-pets-15-35-cooling-mat',
      'en-pets-15-35-cooling-vest',
      'en-pets-15-35-foldable-pool',
    ],
  },
  'book-lovers': {
    slug: 'book-lovers',
    canonicalPath: '/profile/book-lovers/',
    spanishSlug: 'creativos',
    emoji: '📚',
    title: 'Gifts for Book Lovers',
    metaTitle: 'Gifts for Book Lovers: reading gifts by budget | NoWorries',
    metaDescription: 'Reading gifts that actually get used: book stands, reading glasses and display pieces for book lovers. Browse by budget in USD or CAD.',
    introParagraphs: [
      'Book lovers rarely need another generic tote or a gift card they’ll forget. The safer picks improve the reading itself: a stand that holds the page open, glasses for reading in bed, or a display piece for the shelf.',
      'Don’t guess a specific title, series or author unless you know their taste. Skip novelty bookmarks, scented candles with no clear reason, and anything that adds clutter around the reading chair.',
      'Under $15 works for a small reading accessory. $15–$35 covers most useful stands and book-related display pieces. This phase-1 selection has no reading gifts above $35. Use the filter to see what fits.',
    ],
    relatedLinks: [
      { href: '/profile/wellness-self-care/', label: 'Comfort for the reading chair' },
      { href: '/profile/mom/', label: 'Gifts for Mom' },
    ],
    productIds: [
      'en-books-under15-reading-glasses',
      'en-books-15-35-bamboo-stand',
      'en-books-15-35-bookends',
    ],
  },
  'wellness-self-care': {
    slug: 'wellness-self-care',
    canonicalPath: '/profile/wellness-self-care/',
    spanishSlug: 'regalos-bienestar-autocuidado',
    emoji: '🧖',
    title: 'Wellness & Self-Care Gifts',
    metaTitle: 'Wellness & Self-Care Gifts: practical ideas by budget | NoWorries',
    metaDescription: 'Self-care gifts that fit a real routine: eye massagers, cervical pillows, cooling bedding and simple comfort picks. Filter by budget in USD or CAD.',
    introParagraphs: [
      'Wellness works best as something simple they’ll use repeatedly — a pillow that supports the neck, a heating eye massager after screen time, or bedding that makes sleep more comfortable. Skip “perfect routine” kits that end up in a drawer.',
      'Be careful with vague green labels, supplements with big promises, and gadgets that need an app to do anything useful. If the gift requires expensive refills or a method to follow, it stops being a gift and becomes a task.',
      'Under $15 buys immediate comfort. $15–$35 covers small habits that stick. $35–$70 is where the differences are easiest to feel: sleep, reading comfort and everyday textiles. This selection has no items above $70.',
    ],
    relatedLinks: [
      { href: '/profile/book-lovers/', label: 'Gifts for Book Lovers' },
      { href: '/profile/mom/', label: 'Gifts for Mom' },
    ],
    productIds: [
      'en-wellness-under15-cooling-gel-patches',
      'en-wellness-15-35-polarized-sunglasses',
      'en-wellness-15-35-bamboo-mat',
      'en-wellness-35-70-cervical-pillow',
      'en-wellness-35-70-eye-massager',
      'en-wellness-35-70-reading-pillow',
      'en-wellness-35-70-bamboo-sheet',
      'en-wellness-35-70-cooling-blanket',
    ],
  },
  'baby-shower-new-parents': {
    slug: 'baby-shower-new-parents',
    canonicalPath: '/profile/baby-shower-new-parents/',
    spanishSlug: 'bebes',
    emoji: '👶',
    title: 'Baby Shower & New Parent Gifts',
    metaTitle: 'Baby Shower & New Parent Gifts: useful ideas by budget | NoWorries',
    metaDescription: 'Practical baby shower and new parent gifts: muslin sets, activity mats, play gyms and baby monitors. Browse by budget in USD or CAD.',
    introParagraphs: [
      'At a baby shower, the gift parents thank you for is usually the one that removes work: soft muslins for outings, an activity mat, a foldable shade, or a monitor that makes nights easier. Buy for the routine, not for the photo.',
      'Avoid clothes in a guessed size, outfits that only work for one picture, noisy plastic toys, and devices that need an app setup. A practical care item or a simple play piece is a safer choice when you don’t know the family’s habits.',
      'Under $15 works for muslins or small care items. $15–$35 covers everyday gear such as a mat, shade or simple toy. $35–$70 opens up a play gym or audio monitor. This selection has no items above $70.',
    ],
    relatedLinks: [
      { href: '/profile/mom/', label: 'Gifts for Mom' },
      { href: '/profile/wellness-self-care/', label: 'Wellness gifts for parents' },
    ],
    productIds: [
      'en-baby-under15-muslin-set',
      'en-baby-15-35-activity-mat',
      'en-baby-15-35-stroller-shade',
      'en-baby-35-70-play-gym',
      'en-baby-35-70-baby-monitor',
    ],
  },
};

export const ENGLISH_PROFILE_ORDER = [
  'mom',
  'pet-lovers',
  'book-lovers',
  'wellness-self-care',
  'baby-shower-new-parents',
];

export function getEnglishProfile(slug) {
  if (!slug) return null;
  const normalized = String(slug).replace(/^\/|\/$/g, '').replace(/\/+$/, '');
  return ENGLISH_PROFILES[normalized] || null;
}

export function getEnglishDisclosure(market = 'us') {
  return hasAffiliateTag(market)
    ? ENGLISH_SITE_COPY.home.disclosure
    : ENGLISH_SITE_COPY.home.disclosurePreAffiliate;
}
