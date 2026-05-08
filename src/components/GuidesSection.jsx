import React from 'react';

const guides = [
  {
    url: '/eclipse-agosto-2026',
    tag: 'EVENTO · 12 AGO 2026',
    emoji: '🌑',
    title: 'Eclipse solar sobre España',
    desc: 'La primera totalidad visible desde la Península desde 1912. ¿Con quién quieres vivirlo?',
    highlight: true
  },
  {
    url: '/dia-del-padre',
    tag: 'OCASIÓN · 21 JUN',
    emoji: '👔',
    title: 'Día del Padre',
    desc: 'Regalos que no acaban en un cajón. Selección por precio y perfil para acertar sin margen de error.',
    highlight: false
  },
  {
    url: '/san-valentin.html',
    tag: 'OCASIÓN · 14 FEB',
    emoji: '🕯️',
    title: 'San Valentín',
    desc: 'Más allá de las flores y los bombones. Ideas para parejas que prefieren experiencias a tópicos.',
    highlight: false
  },
  {
    url: '/regalo-senderismo.html',
    tag: 'EVERGREEN',
    emoji: '🥾',
    title: 'Regalos para senderistas',
    desc: 'Para quien tiene el monte como plan habitual. Equipamiento, comodidad y detalles que usan de verdad.',
    highlight: false
  },
  {
    url: '/reyes-magos.html',
    tag: 'OCASIÓN · 6 ENE',
    emoji: '✨',
    title: 'Reyes Magos',
    desc: 'La lista de deseos de quien ya no pide juguetes. Selección para adultos que merecen un regalo de verdad.',
    highlight: false
  }
];

const GuidesSection = () => (
  <section className="guided-section">
    <div className="guided-section__inner">
      <div className="guided-section__header">
        <p className="guided-section__label">SELECCIÓN CURADA</p>
        <h2 className="guided-section__title">Guías para ocasiones especiales</h2>
        <p className="guided-section__subtitle">Páginas dedicadas cuando la ocasión lo merece.</p>
      </div>
      <div className="guided-section__grid">
        {guides.map((guide) => (
          <a
            key={guide.url}
            href={guide.url}
            className={`guide-card${guide.highlight ? ' guide-card--highlight' : ''}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="guide-card__meta"><span className="guide-card__tag">{guide.tag}</span></div>
            <div className="guide-card__emoji">{guide.emoji}</div>
            <h3 className="guide-card__title">{guide.title}</h3>
            <p className="guide-card__desc">{guide.desc}</p>
            <span className="guide-card__cta">Ver la guía →</span>
          </a>
        ))}
      </div>
    </div>
  </section>
);

export default GuidesSection;
