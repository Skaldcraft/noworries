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
    it('returns null for profiles without pilot content', () => {
        expect(getProfilePilotContent('papa')).toBeNull();
    });
});
