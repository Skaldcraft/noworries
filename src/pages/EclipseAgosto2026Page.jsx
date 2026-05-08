import React from 'react';
import '@/index.css';

export default function EclipseAgosto2026Page() {
  return (
    <div className="container-main" style={{ background: 'var(--cream)' }}>
      <header className="container-main" style={{padding: '1.8rem 0 1rem', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '1.1rem'}}>
          <span style={{fontSize: '1.32rem', color: 'var(--ink2)', fontFamily: 'Playfair Display, serif', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'lowercase'}}>visita ⮕</span>
          <a href="https://noworries.gift/" target="_blank" rel="noopener noreferrer"
            style={{textDecoration: 'none', color: 'inherit', fontFamily: 'Playfair Display, serif', fontWeight: 700, fontSize: '1.75rem', letterSpacing: '-0.05em', display: 'inline-block'}}>
            noworries.gift 🎁
          </a>
        </div>
      </header>
      <section className="nw-hero">
        <div style={{position:'relative', zIndex:1}}>
          <div className="nw-badge" style={{fontSize:'2.1rem', padding:'10px 32px', marginBottom:'24px'}}>12 · agosto · 2026</div>
          <p className="nw-hero-sup">Eclipse solar sobre España</p>
          <h1>Un instante de conmoción<br /><em>¿Con quién quieres vivirlo?</em></h1>
          <p className="nw-hero-sub" style={{fontSize:'1.14rem'}}>Algunos momentos no avisan. Este sí. Tienes fecha, tienes hora y tienes la persona perfecta en mente. Solo te falta el regalo.</p>
          <div className="nw-hero-ctas" style={{justifyContent:'center'}}>
            <a href="#nw-productos" className="nw-cta-primary" style={{margin:'0 auto', display:'block'}}>ver la selección</a>
          </div>
        </div>
      </section>
      {/* ...resto del contenido adaptado del HTML estático... */}
      <div style={{height: 38}} />
    </div>
  );
}
