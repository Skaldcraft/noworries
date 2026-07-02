import { Link, useLocation } from 'react-router-dom';
import './GuidesSection.css';
import { guideCards } from '@/data/themed-guides';
import { isGuideVisible } from '@/config/guide-visibility';

const GuidesSection = ({ excludeUrl }) => {
  const { pathname } = useLocation();
  const pathToExclude = excludeUrl || pathname;
  const normalizePath = (path) => path.replace(/\/$/, '');
  const visibleGuides = guideCards.filter((guide) => (
    normalizePath(guide.url) !== normalizePath(pathToExclude)
    && isGuideVisible(guide.url)
  ));

  const Tag = (guide) => guide.direct ? 'a' : Link;
  const extraProps = (guide) => guide.direct ? { href: guide.url } : { to: guide.url };

  return (
  <section className="guided-section">
    <div className="guided-section__inner">
      <div className="guided-section__header">
        <p className="guided-section__label">MÁS VALE PREVENIR</p>
        <h2 className="guided-section__title">Cada momento tiene su regalo perfecto</h2>
      </div>
      <div className="guided-section__grid">
        {visibleGuides.map((guide) => {
          const El = Tag(guide);
          const hasDarkCustomBg = Boolean(guide.cardBg);
          const titleStyle = hasDarkCustomBg ? { color: '#e3d4b8' } : undefined;
          const bodyStyle = hasDarkCustomBg ? { color: '#fdffea' } : undefined;
          return (
          <El
            key={guide.url}
            {...extraProps(guide)}
            className={`guide-card${guide.highlight ? ' guide-card--highlight' : ''}`}
            style={guide.cardBg ? {
              backgroundColor: guide.cardBg,
              color: guide.cardText || '#fff',
              borderColor: guide.cardBg,
            } : undefined}
          >
            <div className="guide-card__meta"><span className="guide-card__tag" style={guide.cardTagBg ? { backgroundColor: guide.cardTagBg, borderColor: guide.cardTagBorder, color: guide.cardTagText } : undefined}>{guide.tag}</span></div>
            <div className="guide-card__emoji">{guide.emoji}</div>
            <h3 className="guide-card__title" style={titleStyle}>{guide.title}</h3>
            <p className="guide-card__desc" style={bodyStyle}>{guide.desc}</p>
            <span className="guide-card__cta" style={bodyStyle}>Ver la guía →</span>
          </El>
          );
        })}
      </div>
    </div>
  </section>
  );
};

export default GuidesSection;
