
import React from 'react';
import { Link } from 'react-router-dom';

const guides = [
  {
    url: "/eclipse-agosto-2026.html",
    tag: "EVENTO · 12 AGO 2026",
    emoji: "🌑",
    title: "Eclipse solar sobre España",
    desc: "La primera totalidad visible desde la Península desde 1912. ¿Con quién quieres vivirlo?",
    highlight: true
  },
  {
    url: "/dia-del-padre.html",
    tag: "OCASIÓN · 21 JUN",
    emoji: "👔",
    title: "Día del Padre",
    desc: "Regalos que no acaban en un cajón. Selección por precio y perfil para acertar sin margen de error.",
    highlight: false
  },
  {
    url: "/san-valentin.html",
    tag: "OCASIÓN · 14 FEB",
    emoji: "🕯️",
    title: "San Valentín",
    desc: "Más allá de las flores y los bombones. Ideas para parejas que prefieren experiencias a tópicos.",
    highlight: false
  },
  {
    url: "/regalo-senderismo.html",
    tag: "EVERGREEN",
    emoji: "🥾",
    title: "Regalos para senderistas",
    desc: "Para quien tiene el monte como plan habitual. Equipamiento, comodidad y detalles que usan de verdad.",
    highlight: false
  },
  {
    url: "/reyes-magos.html",
    tag: "OCASIÓN · 6 ENE",
    emoji: "✨",
    title: "Reyes Magos",
    desc: "La lista de deseos de quien ya no pide juguetes. Selección para adultos que merecen un regalo de verdad.",
    highlight: false
  }
];

export default function CuratedGuidesSection() {
  return (
    <section className="guided-section" style={{ backgroundColor: 'var(--sand)', padding: '72px 24px', borderTop: '1px solid #e5e5e5' }}>
      <div className="guided-section__inner" style={{ maxWidth: 1024, margin: '0 auto' }}>
        <div className="guided-section__header" style={{ textAlign: 'center', marginBottom: 48 }}>
          <p className="guided-section__label" style={{ fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.12em', color: 'var(--ink3)', textTransform: 'uppercase', marginBottom: 10 }}>
            SELECCIÓN CURADA
          </p>
          <h2 className="guided-section__title" style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize:  '1.9rem', fontWeight: 700, color: 'var(--ink)', marginBottom: 10, lineHeight: 1.2 }}>
            Guías para ocasiones especiales
          </h2>
          <p className="guided-section__subtitle" style={{ fontSize: '0.95rem', color: 'var(--ink2)', fontFamily: 'Georgia, serif' }}>
            Páginas dedicadas cuando la ocasión lo merece.
          </p>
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
