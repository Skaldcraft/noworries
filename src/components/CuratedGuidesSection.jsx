
/* eslint-disable no-unused-vars */
import React from 'react';
import { Link } from 'react-router-dom';

const guides = [
  {
    url: "/eclipse-agosto-2026",
    tag: "EVENTO · 12 AGO 2026",
    emoji: "🌑",
    title: "Eclipse solar sobre España",
    desc: "La primera totalidad visible desde la Península desde 1912. ¿Con quién quieres vivirlo?",
    highlight: true
  },
  {
    url: "/mundial-futbol-2026",
    tag: "EVENTO · 11 JUN 2026",
    emoji: "⚽",
    title: "Mundial de Fútbol 2026",
    desc: "Guía para vivir la Copa del Mundo desde casa o viajando: accesorios, ideas y productos para aficionados.",
    highlight: false
  }
];

export default function CuratedGuidesSection() {
  return (
    <section className="guided-section" style={{ backgroundColor: 'var(--sand)', padding: '72px 24px', borderTop: '1px solid #e5e5e5' }}>
      <div className="guided-section__inner" style={{ maxWidth: 1024, margin: '0 auto' }}>
        <div className="guided-section__header" style={{ textAlign: 'center', marginBottom: 48 }}>
          <p className="guided-section__label" style={{ fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.12em', color: 'var(--ink3)', textTransform: 'uppercase', marginBottom: 10 }}>
            DESTACADOS
          </p>
          <h2 className="guided-section__title" style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize:  '1.9rem', fontWeight: 700, color: 'var(--ink)', marginBottom: 10, lineHeight: 1.2 }}>
            Una guía para cada ocasión
          </h2>
        </div>
        <div className="guided-section__grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {guides.map(guide => (
            <Link
              key={guide.url}
              to={guide.url}
              className={`guide-card${guide.highlight ? ' guide-card--highlight' : ''}`}
              style={{ display: 'flex', flexDirection: 'column' }}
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
}
