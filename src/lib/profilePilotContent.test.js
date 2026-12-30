import { describe, it, expect } from 'vitest';
import { profilePilotContent, getProfilePilotContent } from './profilePilotContent.js';

describe('profilePilotContent', () => {
    it('defines the mama pilot page', () => {
        const pilot = getProfilePilotContent('mama');
        expect(pilot.heading).toBe('Regalos para mamá');
        expect(pilot.canonicalPath).toBe('/perfil/mama/');
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual(['/perfil/abuelos', '/?profile=mejor_amigo']);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/necesitar/i);
    });
    it('defines the papa pilot page', () => {
        const pilot = getProfilePilotContent('papa');
        expect(pilot.heading).toBe('Regalos para papá');
        expect(pilot.canonicalPath).toBe('/perfil/papa/');
        expect(pilot.metaDescription).toMatch(/Día del Padre/);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual(['/perfil/bebes', '/?profile=deportistas']);
        expect(pilot.introParagraphs.join(' ')).toMatch(/herramienta|termo|linterna/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('defines the pareja pilot page', () => {
        const pilot = getProfilePilotContent('pareja');
        expect(pilot.heading).toBe('Regalos para tu pareja');
        expect(pilot.canonicalPath).toBe('/perfil/pareja/');
        expect(pilot.metaDescription).toMatch(/San Valentín|aniversarios/i);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual([
            '/perfil/regalos-bienestar-autocuidado',
            '/?profile=viajeros',
        ]);
        expect(pilot.introParagraphs.join(' ')).toMatch(/escapada|experiencia/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/detalle perfecto|sorprende sin/i);
    });
    it('defines the bebes pilot page', () => {
        const pilot = getProfilePilotContent('bebes');
        expect(pilot.heading).toBe('Regalos para bebés y nuevos papás');
        expect(pilot.canonicalPath).toBe('/perfil/bebes/');
        expect(pilot.metaDescription).toMatch(/nuevos papás/i);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual(['/perfil/mama/', '/perfil/papa/']);
        expect(pilot.introParagraphs.join(' ')).toMatch(/muselinas|vigilabebés/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('defines the abuelos pilot page', () => {
        const pilot = getProfilePilotContent('abuelos');
        expect(pilot.heading).toBe('Regalos para los abuelos');
        expect(pilot.canonicalPath).toBe('/perfil/abuelos/');
        expect(pilot.metaDescription).toMatch(/sin tecnología complicada/i);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual([
            '/perfil/mama/',
            '/perfil/regalos-bienestar-autocuidado',
        ]);
        expect(pilot.introParagraphs.join(' ')).toMatch(/calor|lámpara|sombrilla/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('defines the amantes-de-los-animales pilot page', () => {
        const pilot = getProfilePilotContent('amantes-de-los-animales');
        expect(pilot.heading).toBe('Regalos para amantes de los animales');
        expect(pilot.canonicalPath).toBe('/perfil/amantes-de-los-animales/');
        expect(pilot.metaDescription).toMatch(/perros y gatos/i);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual([
            '/perfil/basicos-utiles',
            '/perfil/sin-ocasion-especial',
        ]);
        expect(pilot.introParagraphs.join(' ')).toMatch(/cepillo|cama|paseo/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('defines the regalos-bienestar-autocuidado pilot page', () => {
        const pilot = getProfilePilotContent('regalos-bienestar-autocuidado');
        expect(pilot.heading).toBe('Regalos de bienestar y vida consciente');
        expect(pilot.canonicalPath).toBe('/perfil/regalos-bienestar-autocuidado/');
        expect(pilot.metaDescription).toMatch(/autocuidado|sostenibles/i);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual(['/perfil/deportistas', '/perfil/mama/']);
        expect(pilot.introParagraphs.join(' ')).toMatch(/bambú|germinador|descanso/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('defines the basicos-utiles pilot page', () => {
        const pilot = getProfilePilotContent('basicos-utiles');
        expect(pilot.heading).toBe('Regalos básicos y útiles');
        expect(pilot.canonicalPath).toBe('/perfil/basicos-utiles/');
        expect(pilot.metaDescription).toMatch(/comprobador de pilas|quitapelusas/i);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual([
            '/perfil/papa/',
            '/perfil/quien-lo-tiene-todo/',
        ]);
        expect(pilot.introParagraphs.join(' ')).toMatch(/enchufes|abretapas|parasol/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('defines the quien-lo-tiene-todo pilot page with real Amazon ASINs', () => {
        const pilot = getProfilePilotContent('quien-lo-tiene-todo');
        expect(pilot.heading).toBe('Regalos para quien lo tiene todo');
        expect(pilot.canonicalPath).toBe('/perfil/quien-lo-tiene-todo/');
        expect(pilot.metaDescription).toMatch(/B0GRVMNN5P/);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual([
            '/perfil/basicos-utiles/',
            '/perfil/sin-ocasion-especial',
        ]);
        expect(pilot.introParagraphs.join(' ')).toMatch(/B0GRVMNN5P/);
        expect(pilot.introParagraphs.join(' ')).toMatch(/B08MDQD1QG/);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('defines the amigo-invisible pilot page with real Amazon ASINs', () => {
        const pilot = getProfilePilotContent('amigo-invisible');
        expect(pilot.heading).toBe('Regalos para amigo invisible');
        expect(pilot.canonicalPath).toBe('/perfil/amigo-invisible/');
        expect(pilot.metaDescription).toMatch(/menos de 15/);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual([
            '/perfil/companeros',
            '/perfil/sin-ocasion-especial',
        ]);
        expect(pilot.introParagraphs.join(' ')).toMatch(/B0FT8FC81K/);
        expect(pilot.introParagraphs.join(' ')).toMatch(/B0CMPXSH34/);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('defines the cocinillas pilot page with a real Amazon ASIN', () => {
        const pilot = getProfilePilotContent('cocinillas');
        expect(pilot.heading).toBe('Regalos para cocinillas');
        expect(pilot.canonicalPath).toBe('/perfil/cocinillas/');
        expect(pilot.metaDescription).toMatch(/B08CHGF5MD/);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual([
            '/perfil/creativos',
            '/perfil/basicos-utiles/',
        ]);
        expect(pilot.introParagraphs.join(' ')).toMatch(/B08CHGF5MD/);
        expect(pilot.introParagraphs.join(' ')).toMatch(/raclette/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('does not define home teaser labels', () => {
        Object.values(profilePilotContent).forEach((pilot) => {
            expect(pilot).not.toHaveProperty('homeLinkLabel');
        });
    });
    it('defines the ninos pilot page', () => {
        const pilot = getProfilePilotContent('ninos');
        expect(pilot.heading).toBe('Regalos para niños de 5 a 12 años');
        expect(pilot.canonicalPath).toBe('/perfil/ninos/');
        expect(pilot.metaDescription).toMatch(/5 a 12 años/i);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual([
            '/perfil/adolescentes/',
            '/perfil/bebes/',
        ]);
        expect(pilot.introParagraphs.join(' ')).toMatch(/Lego Classic|Código Secreto|constru/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('defines the adolescentes pilot page', () => {
        const pilot = getProfilePilotContent('adolescentes');
        expect(pilot.heading).toBe('Regalos para adolescentes');
        expect(pilot.canonicalPath).toBe('/perfil/adolescentes/');
        expect(pilot.metaDescription).toMatch(/adolescentes/i);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual([
            '/perfil/ninos/',
            '/?profile=videojugadores',
        ]);
        expect(pilot.introParagraphs.join(' ')).toMatch(/cascos|micrófono|Hijos del Gol/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('defines the mejor-amigo pilot page', () => {
        const pilot = getProfilePilotContent('mejor-amigo');
        expect(pilot.heading).toBe('Regalos para tu mejor amigo/a');
        expect(pilot.canonicalPath).toBe('/perfil/mejor-amigo/');
        expect(pilot.metaDescription).toMatch(/mejor amigo/i);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual([
            '/perfil/creativos/',
            '/perfil/pareja/',
        ]);
        expect(pilot.introParagraphs.join(' ')).toMatch(/Cluebox|Zippo|brasero/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('defines the deportistas pilot page', () => {
        const pilot = getProfilePilotContent('deportistas');
        expect(pilot.heading).toBe('Regalos para deportistas');
        expect(pilot.canonicalPath).toBe('/perfil/deportistas/');
        expect(pilot.metaDescription).toMatch(/deportistas/i);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual([
            '/perfil/viajeros/',
            '/perfil/papa/',
        ]);
        expect(pilot.introParagraphs.join(' ')).toMatch(/bastones|Xiaomi Smart Band|dominadas/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('defines the viajeros pilot page', () => {
        const pilot = getProfilePilotContent('viajeros');
        expect(pilot.heading).toBe('Regalos para viajeros');
        expect(pilot.canonicalPath).toBe('/perfil/viajeros/');
        expect(pilot.metaDescription).toMatch(/viajeros/i);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual([
            '/perfil/deportistas/',
            '/?profile=tecnologicos',
        ]);
        expect(pilot.introParagraphs.join(' ')).toMatch(/Stanley|Osprey|organizadores/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('defines the creativos pilot page', () => {
        const pilot = getProfilePilotContent('creativos');
        expect(pilot.heading).toBe('Regalos para creativos');
        expect(pilot.canonicalPath).toBe('/perfil/creativos/');
        expect(pilot.metaDescription).toMatch(/creativos/i);
        expect(pilot.introParagraphs).toHaveLength(3);
        expect(pilot.relatedLinks.map((link) => link.href)).toEqual([
            '/perfil/mejor-amigo/',
            '/perfil/cocinillas/',
        ]);
        expect(pilot.introParagraphs.join(' ')).toMatch(/acuarela|caligrafía|cerámica/i);
        expect(pilot.introParagraphs.join(' ')).not.toMatch(/regalo perfecto|se lo merece|le encantará/i);
    });
    it('returns null for profiles without pilot content', () => {
        expect(getProfilePilotContent('tecnologicos')).toBeNull();
    });
});
