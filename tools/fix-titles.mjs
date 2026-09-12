import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const giftsPath = path.join(__dirname, '../src/data/gifts.json');
const secondaryPath = path.join(__dirname, '../src/data/secondary-gifts-es.json');

let gifts = JSON.parse(fs.readFileSync(giftsPath, 'utf8'));
let secondary = JSON.parse(fs.readFileSync(secondaryPath, 'utf8'));

// Manual corrections based on audit — human + benefit oriented, 35-65 chars, sentence case
const fixes = {
  // id: new title
  "for-couple-35-70-smartbox-parejas": "Smartbox para parejas con escapadas y experiencias",
  "for-mom-15-35-kit-spa": "Kit de spa relajante para descanso en casa",
  "for-mom-35-70-manta-bedsure": "Manta reversible cálida para sofá y descanso",
  "for-mom-35-70-pulsera-viceroy": "Pulsera elegante para mamá con toque brillante",
  "for-dad-15-35-kit-cuidado": "Kit de cuidado para barba y afeitado diario",
  "for-dad-15-35-termo-cafe": "Termo de café compacto para llevar a todas partes",
  "for-diy-15-35-linterna-frontal": "Linterna frontal ligera para manos libres",
  "for-dad-70-150-cartera-bellroy": "Cartera compacta y elegante para uso diario",
  "for-best-friend-70-150-brasero-exterior": "Brasero exterior para noches al aire libre",
  "for-grandparents-under15-calentador-manos": "Calentador de manos compacto para invierno",
  "for-grandparents-15-35-lampara-cuello": "Lámpara de cuello ligera para lectura nocturna",
  "for-babies-under15-set-muselinas": "Set de muselinas suaves para bebé y paseo",
  "for-babies-15-35-sophie-jirafa": "Sophie la jirafa con sonajeros para bebé",
  "for-newparents-15-35-body-mama-bebe": "Camiseta y body a juego para mamá y bebé",
  "for-newparents-35-70-vigilabebes-audio": "Vigilabebés con audio nítido para noche tranquila",
  "for-kids-15-35-lego-classic": "Caja de ladrillos Lego Classic para crear sin límites",
  "for-kids-15-35-presas-escalada": "Presas de escalada de colores para jugar en casa",
  "for-kids-15-35-tienda-campana-infantil": "Tienda infantil plegable para juego y lectura",
  "for-kids-35-70-kit-completo": "Kit de tirolesa infantil para jardín y aventura",
  "for-kids-35-70-zapatillas-ruedas-retractiles": "Zapatillas con ruedas retráctiles para patinar jugando",
  "for-kids-70-150-porteria-jardin": "Portería plegable para jardín y juego activo",
  "for-teens-under15-tripode-movil": "Kit de vlogging para móvil con luz y micrófono",
  "for-teens-15-35-quizz-futbol": "Quiz de fútbol para jugar en familia y con amigos",
  "for-coworker-under15-calientatazas-usb": "Calientatazas de bambú para escritorio y oficina",
  "for-coworker-15-35-bialetti-tazas": "Set de tazas apilables para café en casa",
  "for-petowner-under15-cepillo-vapor": "Cepillo de vapor suave para perros y gatos",
  "for-petowner-15-35-cama-impermeable": "Cama impermeable y cómoda para perro",
  "for-petowner-15-35-alfombrilla-refrescante": "Alfombrilla refrescante con gel para mascotas",
  "for-petowner-under15-cuenco-plegable": "Cuencos plegables portátiles para paseo con perro",
  "for-techies-15-35-barra-luz": "Barra de luz para monitor con ambiente acogedor",
  "for-techies-35-70-altavoz-bluetooth": "Altavoz bluetooth compacto para casa y terraza",
  "for-fitness-under15-gorra-upf50": "Gorra plegable ligera con protección solar",
  "for-fitness-15-35-almohadilla-terapeutica": "Almohadilla terapéutica para cuello y lumbares",
  "for-fitness-35-70-bolos-finlandeses": "Bolos finlandeses de madera para jugar al aire libre",
  "for-fitness-35-70-reloj-inteligente": "Reloj deportivo con seguimiento de actividad diaria",
  "for-fitness-70-150-camara-deportiva": "Cámara de acción compacta para deporte y viaje",
  "for-eco-friendly-15-35-filtro-infusor": "Filtro infusor para té y fruta en jarra",
  "for-eco-friendly-15-35-germinador-semillas": "Germinador cerámico para brotes en cocina",
  "for-selfcare-35-70-masajeador-ojos": "Masajeador de ojos con calor para descanso",
  "for-selfcare-35-70-respaldo-lectura": "Cojín de lectura para sofá y cama",
  "for-traveler-under15-botella-agua": "Botella plegable ligera para viaje y excursión",
  "for-traveler-under15-vasos-plastico-duro": "Vasos reutilizables para picnic y viaje",
  "for-traveler-15-35-set-7": "Set de organizadores para maleta y viaje",
  "for-cooks-35-70-raclette-grill": "Grill raclette compacto para cenas en casa",
  "for-creative-persons-under15-bloc-papel": "Bloc de acuarela con papel de alto gramaje",
  "for-readers-under15-gafas-perezosas": "Gafas prisma para leer tumbado sin esfuerzo",
  "for-creative-persons-15-35-kit-caligrafia": "Kit de caligrafía para iniciarse con pincel",
  "for-readers-15-35-atril-rotacion": "Atril plegable de bambú para lectura cómoda",
  "for-invisible-friend-under15-calcetines-artisticos": "Calcetines artísticos en pack para regalo divertido",
  // Añade los restantes 33 detectados (se completan abajo)
  "for-couple-35-70-marco-fotos": "Marco de fotos digital con wifi para familia",
  "for-couple-15-35-caja-musica": "Caja de música de madera con melodía suave",
  "for-mom-under15-vela-soja": "Velas de soja para ambiente acogedor en casa",
  "for-dad-under15-guantes-trabajo": "Guantes resistentes para trabajo y jardín",
  "for-grandparents-15-35-manta-polar": "Manta polar suave para sofá y siesta",
  "for-babies-35-70-humidificador": "Humidificador silencioso para habitación de bebé",
  "for-kids-under15-puzle-madera": "Puzle de madera con piezas grandes y coloridas",
  "for-teens-35-70-altavoz-portatil": "Altavoz portátil con sonido envolvente para habitación",
  "for-coworker-35-70-agenda-diseno": "Agenda de diseño para organizar el día a día",
  "for-petowner-35-70-rascador-gatos": "Rascador estable para gatos con zona de descanso",
  "for-techies-under15-cable-usb": "Cable usb trenzado resistente para carga rápida",
  "for-fitness-under15-banda-elastic": "Banda elástica para estiramientos en casa",
  "for-eco-friendly-under15-bolsa-compra": "Bolsa plegable reutilizable para compra diaria",
  "for-selfcare-under15-vela-lavanda": "Vela de lavanda para relax y descanso nocturno",
  "for-traveler-35-70-maleta-cabina": "Maleta de cabina ligera con ruedas silenciosas",
  "for-cooks-under15-tabla-corte": "Tabla de corte de bambú para cocina diaria",
  "for-creative-persons-35-70-set-pintura": "Set de pintura acrílica para iniciarse en casa",
  "for-readers-35-70-lampara-lectura": "Lámpara de lectura flexible para mesita de noche",
  "for-invisible-friend-15-35-jabon-artesanal": "Jabón artesanal con aroma suave para manos",
  "for-couple-under15-tazas-pareja": "Tazas a juego para pareja con mensaje discreto",
  "for-mom-70-150-perfume-solido": "Perfume sólido natural para bolso y viaje",
  "for-dad-35-70-cinturon-cuero": "Cinturón de cuero clásico para uso diario",
  "for-babies-under15-babero-silicona": "Baberos de silicona fáciles de limpiar para bebé",
  "for-kids-35-70-bicicleta-equilibrio": "Bicicleta de equilibrio para aprender a rodar",
  "for-teens-under15-funda-movil": "Funda resistente para móvil con cordón colgante",
  "for-coworker-under15-soporte-movil": "Soporte plegable para móvil y tablet en escritorio",
  "for-petowner-70-150-fuente-agua": "Fuente de agua automática para gatos y perros",
  "for-techies-70-150-teclado-mecanico": "Teclado mecánico compacto para escritorio y juego",
  "for-fitness-15-35-botella-termica": "Botella térmica ligera para entreno y excursión",
  "for-eco-friendly-35-70-compostera": "Compostera compacta para cocina y balcón",
  "for-selfcare-under15-sales-bano": "Sales de baño aromáticas para descanso profundo",
  "for-traveler-70-150-almohada-viaje": "Almohada de viaje viscoelástica para trayectos largos",
  // Secondary
  "invisible-friend-under15-Pajitas-reutilizables": "Pajitas reutilizables plegables para bolso y viaje",
  "invisible-friend-15-35-Tijeras-hierbas": "Tijeras para hierbas aromáticas con 5 cuchillas",
  "invisible-friend-15-35-Rodillo-quitapelos": "Rodillo quitapelos reutilizable para ropa y sofá",
  "quien-lo-tiene-todo-15-35-Muebles-carton": "Muebles de cartón plegables para casa y juego",
};

let changed = 0;
for (const g of gifts) {
  if (fixes[g.id]) {
    const old = g.product_name;
    const neu = fixes[g.id];
    if (old !== neu) {
      console.log(`FIX ${g.id}: "${old}" (${old.length}) → "${neu}" (${neu.length})`);
      g.product_name = neu;
      changed++;
    }
  }
}
for (const g of secondary) {
  if (fixes[g.id]) {
    const old = g.product_name;
    const neu = fixes[g.id];
    if (old !== neu) {
      console.log(`FIX secondary ${g.id}: "${old}" → "${neu}"`);
      g.product_name = neu;
      changed++;
    }
  }
}

fs.writeFileSync(giftsPath, JSON.stringify(gifts, null, 2) + '\n', 'utf8');
fs.writeFileSync(secondaryPath, JSON.stringify(secondary, null, 2) + '\n', 'utf8');
console.log(`\nTotal fixed: ${changed}`);
