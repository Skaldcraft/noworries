const { enrichGiftCopy } = require('./src/lib/giftCopy.js');
const data = require('./src/data/gifts.json');
const product = data.find(p => p.asin === 'B07P6D2F69');

console.log('=== STANLEY B07P6D2F69 ===');
console.log('Base justification:', product.justification.substring(0, 100) + '...');
console.log('Base why:', product.why_it_works.substring(0, 100) + '...');
const enriched = enrichGiftCopy(product);
console.log('Enriched justification:', enriched.justification.substring(0, 100) + '...');
console.log('Enriched why:', enriched.why_it_works.substring(0, 100) + '...');
console.log('Justification changed:', product.justification !== enriched.justification);
console.log('Why changed:', product.why_it_works !== enriched.why_it_works);

// Also test with a weak copy product
const weakProduct = data.find(p => p.asin === 'B07QJ7BVM4'); // example
if (weakProduct) {
  console.log('\n=== WEAK PRODUCT ===');
  console.log('Base justification:', weakProduct.justification?.substring(0, 80) || 'undefined');
  console.log('Base why:', weakProduct.why_it_works?.substring(0, 80) || 'undefined');
  const weakEnriched = enrichGiftCopy(weakProduct);
  console.log('Enriched justification:', weakEnriched.justification.substring(0, 80) + '...');
  console.log('Enriched why:', weakEnriched.why_it_works.substring(0, 80) + '...');
  console.log('Justification changed:', weakProduct.justification !== weakEnriched.justification);
  console.log('Why changed:', weakProduct.why_it_works !== weakEnriched.why_it_works);
}