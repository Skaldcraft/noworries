#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const SOURCE_PATH = path.join(ROOT, 'src', 'data', 'gifts.json');
const LIGHT_PATH = path.join(ROOT, 'src', 'data', 'gifts-light.json');
const DETAIL_PATH = path.join(ROOT, 'src', 'data', 'gifts-detail.json');

function sanitizeLightGift(gift = {}) {
  const {
    justification,
    why_it_works,
    searchable_text,
    ...rest
  } = gift;

  return rest;
}

export function buildMarketCatalogSnapshots() {
  const raw = fs.readFileSync(SOURCE_PATH, 'utf8');
  const gifts = JSON.parse(raw);

  const lightGifts = gifts.map(sanitizeLightGift);
  const detailGifts = gifts.map((gift) => ({ ...gift }));

  fs.writeFileSync(LIGHT_PATH, JSON.stringify(lightGifts, null, 2), 'utf8');
  fs.writeFileSync(DETAIL_PATH, JSON.stringify(detailGifts, null, 2), 'utf8');

  console.log(`[catalog-sync] ${gifts.length} regalos sincronizados en gifts-light.json y gifts-detail.json`);
  return { lightGifts, detailGifts };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  buildMarketCatalogSnapshots();
}