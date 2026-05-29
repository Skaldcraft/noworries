import { Link, useLocation } from 'react-router-dom';
import './GuidesSection.css';
import { guideCards } from '@/data/themed-guides';

const GuidesSection = ({ excludeUrl }) => {
  const { pathname } = useLocation();
  const pathToExclude = excludeUrl || pathname;
  const normalizePath = (path) => path.replace(/\/$/, '');
  const visibleGuides = guideCards.filter((guide) => normalizePath(guide.url) !== normalizePath(pathToExclude));

  return (
  <section className="guided-section">
    <div className="guided-section__inner">
      <div className="guided-section__header">
        <p className="guided-section__label">DESTACADOS</p>
        <h2 className="guided-section__title">Una guía para cada ocasión</h2>
      </div>
      <div className="guided-section__grid">
        {visibleGuides.map((guide) => (
          <Link
            key={guide.url}
            to={guide.url}
            className={`guide-card${guide.highlight ? ' guide-card--highlight' : ''}`}
          >
            <div className="guide-card__meta"><span className="guide-card__tag">{guide.tag}</span></div>
            <div className="guide-card__emoji">{guide.emoji}</div>
            <h3 className="guide-card__title">{guide.title}</h3>
            <p className="guide-card__desc">{guide.desc}</p>
            <span className="guide-card__cta">Ver la guía →</span>
          </Link>
        ))}
      </div>
    </div>
  </section>
  );
};

export default GuidesSection;
