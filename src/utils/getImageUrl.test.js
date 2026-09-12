import { describe, it, expect } from 'vitest';
import { getImageUrl } from './getImageUrl.js';

describe('getImageUrl', () => {
  it('returns empty for falsy', () => {
    expect(getImageUrl('')).toBe('');
    expect(getImageUrl(null)).toBe('');
  });

  it('handles absolute, data and relative paths', () => {
    expect(getImageUrl('https://example.com/a.jpg')).toBe('https://example.com/a.jpg');
    expect(getImageUrl('data:image/png;base64,xxx')).toBe('data:image/png;base64,xxx');
    expect(getImageUrl('images/foo.webp')).toBe('/images/foo.webp');
    expect(getImageUrl('/images/foo.webp')).toBe('/images/foo.webp');
  });
});
