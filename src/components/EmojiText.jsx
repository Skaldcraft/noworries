function splitEmojiClusters(value = '') {
  const text = String(value || '');
  if (!text) return [];

  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter('es', { granularity: 'grapheme' });
    return [...segmenter.segment(text)].map((segment) => segment.segment).filter(Boolean);
  }

  return Array.from(text);
}

export default function EmojiText({ value, className = '', ariaLabel }) {
  const clusters = splitEmojiClusters(value);

  if (clusters.length <= 1) {
    return (
      <span className={className} role="img" aria-label={ariaLabel}>
        {value}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center whitespace-nowrap gap-[0.04em] ${className}`.trim()} role="img" aria-label={ariaLabel}>
      {clusters.map((cluster, index) => (
        <span key={`${cluster}-${index}`} className="block leading-none">
          {cluster}
        </span>
      ))}
    </span>
  );
}