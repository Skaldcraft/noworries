

// NOTA IMPORTANTE:
// Al promover o añadir un regalo con este script, la inserción en gifts.json respeta automáticamente el orden por perfil (según style-guide.json)
// y por rango de precio (under15, 15-35, 35-70, 70-150). No es necesario ordenar manualmente después de cada inserción.
// Usa `node manage.js promote [ID/ASIN]` para mantener el catálogo siempre ordenado.

import { buildMarketCatalogSnapshots } from './tools/build-market-data.mjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import process from 'node:process';
import { profileDisplayLabels, normalizePriceRange } from './src/lib/profiles.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const GIFTS_PATH = path.join(__dirname, 'src/data/gifts.json');
const SECONDARY_PATH = path.join(__dirname, 'src/data/secondary-gifts-es.json');
const IMAGES_DIR = path.join(__dirname, 'public/images');

// Mapeo de prefijos antiguos a nuevos para mantener consistencia
const PREFIX_MAP = {
    'invisible-friend': 'for-invisible-friend',
    'detalle': 'small-gift',
    'solo-porque-si': 'just-because',
    'quien-lo-tiene-todo': 'for-someone-who-has-everything'
};

// Mapeo de recipient a prefijo correcto
const RECIPIENT_PREFIX_MAP = {
    'PARA AMIGO INVISIBLE': 'for-invisible-friend',
    'EL DETALLE': 'small-gift',
    'SOLO PORQUE SÍ': 'just-because',
    'PARA QUIEN LO TIENE TODO': 'for-someone-who-has-everything',
    'BÁSICOS ÚTILES': 'basicos-utiles'
};

function getCorrectPrefix(product) {
    // Primero verificar si el recipient tiene mapeo directo
    const recipientUpper = product.recipient?.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    for (const [key, value] of Object.entries(RECIPIENT_PREFIX_MAP)) {
        const keyNormalized = key.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        if (recipientUpper.includes(keyNormalized)) {
            return value;
        }
    }
    
    // Si no, verificar si el prefijo actual necesita corrección
    for (const [oldPrefix, newPrefix] of Object.entries(PREFIX_MAP)) {
        if (product.id.startsWith(oldPrefix + '-')) {
            return newPrefix;
        }
    }
    
    // Devolver el prefijo original
    return product.id.split('-').slice(0, 2).join('-');
}

function getProfileFromId(giftId) {
    const prefix = giftId.split('-').slice(0, 2).join('-');
    for (const [oldPrefix, newPrefix] of Object.entries(PREFIX_MAP)) {
        if (prefix === oldPrefix) return newPrefix;
    }
    return prefix;
}

function loadData() {
    const gifts = JSON.parse(fs.readFileSync(GIFTS_PATH, 'utf8'));
    const secondary = JSON.parse(fs.readFileSync(SECONDARY_PATH, 'utf8'));
    return { gifts, secondary };
}

function saveData(gifts, secondary) {
    const tmpGifts = GIFTS_PATH + '.tmp';
    const tmpSecondary = SECONDARY_PATH + '.tmp';
    fs.writeFileSync(tmpGifts, JSON.stringify(gifts, null, 2), 'utf8');
    fs.writeFileSync(tmpSecondary, JSON.stringify(secondary, null, 2), 'utf8');
    fs.renameSync(tmpGifts, GIFTS_PATH);
    fs.renameSync(tmpSecondary, SECONDARY_PATH);

    buildMarketCatalogSnapshots();
}

function status() {
    const { gifts, secondary } = loadData();
    console.log(`\n=== ESTADO DEL PROYECTO ===`);
    console.log(`Showroom (gifts.json):     ${gifts.length} productos`);
    console.log(`Warehouse (secondary.json): ${secondary.length} productos`);
    
    // Check duplicates
    const giftAsins = new Set(gifts.map(p => p.asin));
    const duplicates = secondary.filter(p => giftAsins.has(p.asin));
    if (duplicates.length > 0) {
        console.log(`\n[!] ADVERTENCIA: ${duplicates.length} productos del almacén ya están en el escaparate.`);
    }
}

function clean() {
    const { gifts, secondary } = loadData();
    const giftAsins = new Set(gifts.map(p => p.asin).filter(Boolean));
    const giftIds = new Set(gifts.map(p => p.id));
    
    const initialCount = secondary.length;
    const cleaned = secondary.filter(p => !giftAsins.has(p.asin) && !giftIds.has(p.id));
    
    if (cleaned.length < initialCount) {
        saveData(gifts, cleaned);
        console.log(`\n[+] Limpieza completada: se han eliminado ${initialCount - cleaned.length} duplicados del Almacén.`);
    } else {
        console.log(`\n[+] El Almacén ya está limpio de duplicados.`);
    }
}

function promote(idOrAsin) {
    const { gifts, secondary } = loadData();
    const index = secondary.findIndex(p => p.id === idOrAsin || p.asin === idOrAsin);

    let alreadyInShowcase = false;
    let showcaseIndex = -1;
    let product;

    if (index !== -1) {
        product = JSON.parse(JSON.stringify(secondary[index])); // Clonar para no mutar el original
    } else {
        // Fallback: buscar en el Escaparate (gifts) por si ya fue promovido
        showcaseIndex = gifts.findIndex(p => p.id === idOrAsin || p.asin === idOrAsin);
        if (showcaseIndex !== -1) {
            product = JSON.parse(JSON.stringify(gifts[showcaseIndex]));
            alreadyInShowcase = true;
            console.log(`\n[*] Producto '${product.product_name}' ya está en el Escaparate. Refrescando posición...`);
        }
    }

    if (!product) {
        console.log(`\n[!] Error: No se encontró el producto '${idOrAsin}' en el Almacén ni en el Escaparate.`);
        return;
    }

    // REFUERZO: Convertir profile_fit (string) en profiles (array) con el nombre de perfil correcto
    if (product.profile_fit && !product.profiles) {
        const fit = product.profile_fit.trim();
        const normalizedFit = fit.replace('-', '_');
        let profileName = profileDisplayLabels[fit] || profileDisplayLabels[normalizedFit] || '';
        
        if (!profileName) {
            switch (fit) {
                case 'amigo-invisible': profileName = 'Para amigo invisible'; break;
                case 'detalle': profileName = 'Para el detalle'; break;
                case 'solo-porque-si': profileName = 'Solo porque sí'; break;
                case 'quien-lo-tiene-todo': profileName = 'Para quien lo tiene todo'; break;
                case 'basicos-utiles': profileName = 'Básicos útiles'; break;
                case 'ninos': profileName = 'Para niños (5–12 años)'; break;
                default: profileName = 'Perfil: ' + fit;
            }
        }
        product.profiles = [profileName];
    }
    
    // Corregir prefijo del ID si es necesario
    const correctPrefix = getCorrectPrefix(product);
    let oldPrefix = '';
    
    for (const [old, _newPrefix] of Object.entries(PREFIX_MAP)) {
        if (product.id.startsWith(old + '-')) {
            oldPrefix = old;
            break;
        }
    }
    
    if (oldPrefix && oldPrefix !== correctPrefix) {
        const newId = product.id.replace(oldPrefix + '-', correctPrefix + '-');
        console.log(`\n[*] Corrigiendo ID: ${product.id} → ${newId}`);
        product.id = newId;
    }
    
    // Check if ASIN already in gifts (skip if product is already in showcase — we're refreshing)
    if (!alreadyInShowcase && product.asin && gifts.some(p => p.asin === product.asin)) {
        console.log(`\n[!] Error: El producto '${product.product_name}' ya existe en el escaparate.`);
        return;
    }
    
    // Check if there's already a product with same profile and price_range
    const productProfile = getProfileFromId(product.id);
    const normalizedTargetRange = normalizePriceRange(product.price_range);
    
    // Remove ALL competitors (same profile + price_range) — not just the first,
    // so the refreshed product gets the highest index and wins the homepage dedup
    for (let i = gifts.length - 1; i >= 0; i--) {
        // Skip the product itself if it's already in the showcase
        if (alreadyInShowcase && i === showcaseIndex) continue;
        const gProfile = getProfileFromId(gifts[i].id);
        const gRange = normalizePriceRange(gifts[i].price_range);
        if (gProfile === productProfile && gRange === normalizedTargetRange) {
            const existing = gifts.splice(i, 1)[0];
            secondary.push(existing);
            console.log(`\n[*] Moviendo producto anterior '${existing.product_name}' al almacén...`);
        }
    }
    
    // Check image
    if (product.image && product.image.trim() !== "") {
        let imgName = product.image.replace('/images/', '').split('?')[0];
        let imgExists = false;
        
        // Buscar archivos sin extensión o con cualquier extensión
        if (fs.existsSync(path.join(IMAGES_DIR, imgName))) {
            imgExists = true;
        } else {
            const files = fs.readdirSync(IMAGES_DIR);
            const match = files.find(f => f.startsWith(imgName + '.') || f === imgName);
            if (match) {
                imgExists = true;
                product.image = '/images/' + match;
            }
        }
        
        if (!imgExists) {
            console.log(`\n[?] Aviso: La imagen '${imgName}' no existe, pero el producto será promovido igual.`);
        }
    } else {
        console.log(`\n[?] Aviso: El producto no tiene imagen definida.`);
    }
    
        // Remove product from its current location (warehouse or showcase)
    if (alreadyInShowcase) {
        // Remove from gifts (index may have shifted due to competitor removal)
        const currentIndex = gifts.findIndex(p => p.asin === product.asin);
        if (currentIndex !== -1) {
            gifts.splice(currentIndex, 1);
        }
    } else {
        secondary.splice(index, 1);
    }

        // Determinar posición de inserción según perfil y rango de precio
        const order = [
            'under15',
            '15-35',
            '35-70',
            '70-150'
        ];

        const productProfile2 = getProfileFromId(product.id);
        const productTier2 = product.tier || '';
        let insertIndex = gifts.findIndex(g => {
            const gProfile = getProfileFromId(g.id);
            if (productTier2 === 'occasion') {
                if (g.tier === 'occasion' && gProfile === productProfile2) {
                    return order.indexOf(normalizePriceRange(g.price_range)) > order.indexOf(normalizePriceRange(product.price_range));
                }
            } else {
                if (g.tier === productTier2 && gProfile === productProfile2) {
                    return order.indexOf(normalizePriceRange(g.price_range)) > order.indexOf(normalizePriceRange(product.price_range));
                }
            }
            return false;
        });
        if (insertIndex === -1) {
            for (let i = gifts.length - 1; i >= 0; i--) {
                const g = gifts[i];
                const gProfile = getProfileFromId(g.id);
                const gPrice = normalizePriceRange(g.price_range);
                const productPrice = normalizePriceRange(product.price_range);
                if (productTier2 === 'occasion') {
                    if (g.tier === 'occasion' && gProfile === productProfile2 && gPrice === productPrice) {
                        insertIndex = i;
                        break;
                    }
                } else {
                    if (g.tier === productTier2 && gProfile === productProfile2 && gPrice === productPrice) {
                        insertIndex = i;
                        break;
                    }
                }
            }
            if (insertIndex === -1) {
                insertIndex = gifts.findIndex(g => {
                    if (productTier2 === 'occasion') {
                        return g.tier === 'occasion' && order.indexOf(normalizePriceRange(g.price_range)) > order.indexOf(normalizePriceRange(product.price_range));
                    } else {
                        return g.tier === productTier2 && order.indexOf(getProfileFromId(g.id)) > order.indexOf(productProfile2);
                    }
                });
                if (insertIndex === -1) insertIndex = gifts.length;
            }
        }
        gifts.splice(insertIndex, 0, product);

        saveData(gifts, secondary);
        console.log(`\n[+] PROMOVIDO: '${product.product_name}' movido al Escaparate en la posición ${insertIndex}.`);
}

function demote(idOrAsin) {
    const { gifts, secondary } = loadData();
    const index = gifts.findIndex(p => p.id === idOrAsin || p.asin === idOrAsin);
    
    if (index === -1) {
        console.log(`\n[!] Error: No se encontró el producto '${idOrAsin}' en el Escaparate.`);
        return;
    }
    
    const product = gifts[index];
    gifts.splice(index, 1);
    secondary.push(product);
    
    saveData(gifts, secondary);
    console.log(`\n[-] RETIRADO: '${product.product_name}' devuelto al Almacén.`);
}

function listWarehouse(profile) {
    const { secondary } = loadData();
    const filtered = profile 
        ? secondary.filter(p => p.profile_fit && p.profile_fit.includes(profile))
        : secondary;
        
    console.log(`\n=== PRODUCTOS EN ALMÁCEN${profile ? ' (Perfil: ' + profile + ')' : ''} ===`);
    if (filtered.length === 0) {
        console.log("No hay productos que coincidan.");
        return;
    }
    
    filtered.forEach(p => {
        const hasImg = (p.image && p.image.trim() !== "") ? "[IMG]" : "[   ]";
        console.log(`${hasImg} ID: ${p.id.padEnd(35)} | ASIN: ${p.asin.padEnd(10)} | ${p.product_name}`);
    });
}

// MAIN
const args = process.argv.slice(2);
const cmd = args[0];
const target = args[1];

switch(cmd) {
    case 'status': status(); break;
    case 'clean': clean(); break;
    case 'list': listWarehouse(target); break;
    case 'promote': promote(target); break;
    case 'demote': demote(target); break;
    default:
        console.log("\nUso de manage.js:");
        console.log("  node manage.js status             - Ver estado general");
        console.log("  node manage.js clean              - Eliminar duplicados del Almacén");
        console.log("  node manage.js list [perfil]      - Listar productos del Almacén");
        console.log("  node manage.js promote [ID/ASIN]  - Mover del Almacén al Escaparate");
        console.log("  node manage.js demote [ID/ASIN]   - Mover del Escaparate al Almacén");
}
