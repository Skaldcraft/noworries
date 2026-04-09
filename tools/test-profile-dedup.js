#!/usr/bin/env node
// tools/test-profile-dedup.js
// Test: Al filtrar por perfil sin rango, deben aparecer TODOS los regalos de ese perfil (sin deduplicar por rango).

import { readFileSync } from 'node:fs';
import path from 'node:path';

const GIFTS_PATH = path.resolve('src/data/gifts.json');

function loadGifts() {
  return JSON.parse(readFileSync(GIFTS_PATH, 'utf8'));
}

function filterByProfile(gifts, profile) {
  // Simula el filtrado frontend: solo por perfil, sin rango
  return gifts.filter(gift => Array.isArray(gift.profiles) && gift.profiles.includes(profile));
}

function runTest(profile) {
  const gifts = loadGifts();
  const filtered = filterByProfile(gifts, profile);
  // Agrupa por rango para mostrar si hay más de uno por perfil
  const byRange = {};
  filtered.forEach(gift => {
    const range = gift.priceRange || 'all';
    byRange[range] = byRange[range] || [];
    byRange[range].push(gift.id);
  });
  // Si hay más de un regalo por perfil, el test pasa
  const total = filtered.length;
  const uniqueIds = new Set(filtered.map(g => g.id));
  if (total !== uniqueIds.size) {
    console.error(`❌ IDs duplicados para perfil ${profile}`);
    process.exit(1);
  }
  if (total <= 1) {
    console.error(`❌ Solo se encontró un regalo para perfil ${profile}`);
    process.exit(1);
  }
  console.log(`✅ Test OK para perfil '${profile}': ${total} regalos encontrados.`);
  Object.entries(byRange).forEach(([range, ids]) => {
    console.log(`   - Rango ${range}: ${ids.length} regalos`);
  });
}

// Puedes añadir más perfiles aquí según tu catálogo
const profilesToTest = [
  'Para gente casera',
  'Para tecnológicos/gamers',
  'Para niños (5–12 años)',
  'Para tu pareja',
];

profilesToTest.forEach(runTest);
