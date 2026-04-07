#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { rewriteGiftCopy } from '../src/lib/giftCopy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const giftsPath = path.join(__dirname, '..', 'src', 'data', 'gifts.json');

const raw = fs.readFileSync(giftsPath, 'utf8');
const gifts = JSON.parse(raw);

const rewritten = gifts.map((gift) => rewriteGiftCopy(gift));

fs.writeFileSync(giftsPath, `${JSON.stringify(rewritten, null, 2)}\n`, 'utf8');
console.log(`Rewritten copy for ${rewritten.length} gifts in src/data/gifts.json`);
