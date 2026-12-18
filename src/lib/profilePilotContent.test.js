import { describe, it, expect } from 'vitest';
import { getProfilePilotContent } from './profilePilotContent.js';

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
        expect(pilot.homeLinkLabel).toBe('Ver más para papá');
    });
    it('returns null for profiles without pilot content', () => {
        expect(getProfilePilotContent('abuelos')).toBeNull();
    });
});
