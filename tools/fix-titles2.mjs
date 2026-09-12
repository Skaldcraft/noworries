import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const giftsPath = path.join(__dirname, '../src/data/gifts.json');
let gifts = JSON.parse(fs.readFileSync(giftsPath, 'utf8'));

const fixes = {
  "for-selfcare-35-70-respaldo-lectura": "Cojín de lectura cómodo para sofá y cama",
  "for-readers-under15-gafas-perezosas": "Gafas prisma para leer tumbado con comodidad",
  "for-invisible-friend-under15-esponja-scrub": "Esponja de doble cara para cocina y baño",
  "for-celebration-15-35-farolillos-voladores": "Farolillos voladores de papel para celebraciones",
  "for-celebration-15-35-juego-guatafac": "Juego de cartas divertido para fiestas con amigos",
  "for-celebration-15-35-maquina-burbujas": "Máquina de burbujas divertida para fiestas",
  "for-celebration-35-70-karaoke-portatil": "Karaoke portátil con pantalla para fiestas en casa",
  "new-home-35-70-mesa-auxiliar": "Mesa auxiliar con enchufes para salón",
  "small-gift-under15-set-te": "Set de té de hierbas para pausa relajante",
  "small-gift-under15-taza-magica": "Taza mágica que revela dibujo con calor",
  "for-best-friend-15-35-velas-perfumadas": "Velas aromáticas de soja para ambiente acogedor",
  "for-traveler-35-70-ventilador-portatil": "Ventilador portátil plegable para viaje y despacho",
  "for-newparents-15-35-toldo-carrito": "Toldo solar para carrito con protección y sombra",
  "for-grandparents-70-150-climatizador-evaporativo": "Climatizador compacto para verano y noches cálidas",
  "for-fitness-15-35-botella-acero-inoxidable": "Botella de acero con pajita para entreno diario",
  "new-home-15-35-cortinas-opacas": "Cortinas opacas para dormitorio con luz suave",
  "small-gift-under15-abanico-original": "Abanico plegable con estuche para bolso",
  "for-selfcare-under15-pijama-algodon": "Pijama corto de algodón con estampado divertido",
  "for-selfcare-under15-spray-refrescante": "Spray refrescante con aroma suave para bolso",
  "for-selfcare-under15-gel-aloe-vera": "Gel de aloe vera puro para cuidado diario",
  "for-sinocasionespecial-under15-sombrero-uv": "Sombrero plegable con protección solar para paseo",
  "for-traveler-15-35-bolsa-termica": "Bolsa térmica compacta para comida y picnic",
  "for-fitness-under15-toalla-microfibra": "Toalla de microfibra ligera para deporte y playa",
  "for-fitness-under15-calcetines-transpirables": "Pack de calcetines transpirables para entreno diario",
  "for-traveler-under15-panos-microfibra": "Paños de microfibra para coche y hogar",
  "for-grandparents-35-70-ventilador-camping": "Ventilador portátil con luz para camping y terraza",
  "for-selfcare-35-70-sabana-bajera-bambu": "Sábana bajera fresca de bambú para verano",
  "for-selfcare-35-70-manta-refrescante": "Manta refrescante de doble cara para verano",
  "for-traveler-70-150-nevera-electrica": "Nevera eléctrica portátil para coche y excursión",
  "for-traveler-0-15-parasol-ventana-trasera": "Parasol para coche con protección solar",
  "for-babies-15-35-alfombra-bebe": "Alfombra acolchada plegable para juegos de bebé",
  "new-home-15-35-red-sombra": "Red de sombra para jardín y terraza soleada",
  "for-selfcare-0-15-parches-gel": "Parches de gel refrescante para frente y sienes",
  "for-fitness-0-15-toallas-enfriamiento": "Toallas refrescantes para deporte y calor",
  "for-fitness-0-15-diadema-enfriamiento": "Diadema refrescante para entreno y carrera",
};

let changed=0;
for (const g of gifts) {
  if (fixes[g.id] && g.product_name !== fixes[g.id]) {
    console.log(`FIX ${g.id}: "${g.product_name}" (${g.product_name.length}) → "${fixes[g.id]}" (${fixes[g.id].length})`);
    g.product_name = fixes[g.id];
    changed++;
  }
}
fs.writeFileSync(giftsPath, JSON.stringify(gifts, null, 2) + '\n', 'utf8');
console.log(`Total fixed 2: ${changed}`);
