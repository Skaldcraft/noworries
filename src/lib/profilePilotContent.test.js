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
    it('does not define home teaser labels', () => {
        Object.values(profilePilotContent).forEach((pilot) => {
            expect(pilot).not.toHaveProperty('homeLinkLabel');
        });
    });
    it('returns null for profiles without pilot content', () => {
        expect(getProfilePilotContent('abuelos')).toBeNull();
    });
});
