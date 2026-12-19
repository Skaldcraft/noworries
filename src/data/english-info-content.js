// Minimal English support pages for phase 1. They keep links and the consent
// notice useful without importing the Spanish editorial pages into the EN site.

import { ENGLISH_AFFILIATE_DISCLOSURE_TOKEN, getEnglishDisclosure } from './english-site-content.js';

export const ENGLISH_INFO_PAGES = {
  '/como-funciona': {
    canonicalPath: '/como-funciona',
    title: 'How NoWorries works',
    metaTitle: 'How NoWorries works | NoWorries',
    metaDescription: 'Pick a person, set a budget, and get a short list of gift ideas for shoppers in the US and Canada.',
    heading: 'How NoWorries works',
    paragraphs: [
      'Choose who you are shopping for and set a budget. We show a short list of products selected for that combination, with the reason each one is worth a look.',
      'Use the budget filter if you need to stay under a specific amount. Prices are shown in USD or CAD depending on the market you select, and Amazon is the final source for price and availability.',
      ENGLISH_AFFILIATE_DISCLOSURE_TOKEN,
    ],
  },
  '/sobre-nosotros': {
    canonicalPath: '/sobre-nosotros',
    title: 'About NoWorries',
    metaTitle: 'About NoWorries | NoWorries',
    metaDescription: 'NoWorries is a practical gift guide for the US and Canada, built around person, occasion and budget.',
    heading: 'About NoWorries',
    paragraphs: [
      'NoWorries is a small independent gift guide. We write for people who want a clear answer, not another endless list of “gift ideas” to scroll through.',
      'The English edition is written for shoppers in the United States and Canada. It is a cultural adaptation, not a translation, and it uses the local budgets, stores and occasions that people actually shop for.',
      'Questions? Email skald@skaldcraft.com.',
    ],
  },
  '/aviso-legal': {
    canonicalPath: '/aviso-legal',
    title: 'Legal notice',
    metaTitle: 'Legal notice | NoWorries',
    metaDescription: 'Legal and contact information for the English edition of NoWorries.',
    heading: 'Legal notice',
    paragraphs: [
      'This site is operated by Skaldcraft. Contact: skald@skaldcraft.com.',
      'Product names, images and trademarks belong to their respective owners. Amazon, Amazon.com and Amazon.ca are trademarks of Amazon.com, Inc. or its affiliates.',
      'Gift suggestions are editorial opinion, not a guarantee that a product is in stock, available in your location, or suitable for a specific recipient. Check the Amazon listing before buying.',
    ],
  },
  '/politica-privacidad': {
    canonicalPath: '/politica-privacidad',
    title: 'Privacy policy',
    metaTitle: 'Privacy policy | NoWorries',
    metaDescription: 'How NoWorries handles language, market and consent preferences on the English edition.',
    heading: 'Privacy policy',
    paragraphs: [
      'NoWorries does not ask you to create an account. We store your language choice in a cookie and local storage so the site opens in the language you selected. On the English edition we also store your US or Canada market choice.',
      'Analytics is off by default. If you opt in, Google Tag Manager and Google Analytics 4 load with a market label so we can understand site usage. If you reject, no analytics script is loaded.',
      'We do not use affiliate links yet. If affiliate links go live later, this page will say so before they appear.',
      'For privacy questions, email skald@skaldcraft.com.',
    ],
  },
  '/politica-cookies': {
    canonicalPath: '/politica-cookies',
    title: 'Cookie policy',
    metaTitle: 'Cookie policy | NoWorries',
    metaDescription: 'Necessary and analytics cookies on the English edition of NoWorries, with separate US and Canada consent storage.',
    heading: 'Cookie policy',
    paragraphs: [
      'Necessary cookies keep the site working. nw_lang_pref remembers your language choice, nw_market_pref remembers US or Canada, and cookiealert_consent_us or cookiealert_consent_ca stores your cookie decision for that market only.',
      'Analytics cookies are off until you opt in. If you accept analytics, Google Tag Manager (GTM-PLFGPH3F) and Google Analytics 4 (G-NTXV4LLQK8) load with a market label. If you reject, they do not load.',
      'There are no active marketing cookies on this site. If that changes, a marketing category will be added and will stay off until you opt in.',
      'You can reopen cookie settings at any time with the “Cookie settings” tab at the bottom of the page.',
    ],
  },
};

export const ENGLISH_INFO_PATHS = Object.keys(ENGLISH_INFO_PAGES);

export function getEnglishInfoPage(pathname = '', market = 'us') {
  const normalized = String(pathname || '').replace(/\/+$/, '') || '/';
  const page = ENGLISH_INFO_PAGES[normalized];
  if (!page) return null;
  return {
    ...page,
    paragraphs: page.paragraphs.map((paragraph) => (
      paragraph === ENGLISH_AFFILIATE_DISCLOSURE_TOKEN ? getEnglishDisclosure(market) : paragraph
    )),
  };
}
