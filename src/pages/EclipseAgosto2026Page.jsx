import React, { useEffect, useState } from 'react';
import '@/index.css';

export default function EclipseAgosto2026Page() {
  return (
    <div style={{width:'100vw', minHeight:'100vh', background:'var(--cream)', margin:0, padding:0}}>
      <iframe
        src="/eclipse-agosto-2026/index.html"
        title="Eclipse Agosto 2026"
        style={{
          width: '100vw',
          minHeight: '100vh',
          border: 'none',
          display: 'block',
          background: 'var(--cream)',
          overflow: 'auto',
        }}
        allowFullScreen
        loading="eager"
      />
    </div>
  );
              <li style={{flex: '1 1 320px', minWidth: 260, maxWidth: 400, background: 'var(--cream)', borderRadius: '1.1rem', boxShadow: '0 4px 18px -8px rgba(0,0,0,0.07)', padding: '1.2rem 1.3rem', margin: 0}}>
                <span style={{fontSize: '1.25rem'}}>🛡️</span> <strong>Gafas homologadas</strong><br />Cumplen la norma ISO 12312-2 y están diseñadas específicamente para la observación directa del sol.
              </li>
              <li style={{flex: '1 1 320px', minWidth: 260, maxWidth: 400, background: 'var(--cream)', borderRadius: '1.1rem', boxShadow: '0 4px 18px -8px rgba(0,0,0,0.07)', padding: '1.2rem 1.3rem', margin: 0}}>
                <span style={{fontSize: '1.25rem'}}>🎉</span> <strong>Pack de 12 — ideal para grupos</strong><br />Perfecto para familias, colegios o actividades en grupo. Todos pueden vivir la experiencia juntos de forma segura.
              </li>
            </ul>
            <div style={{textAlign: 'center', marginBottom: '1.7rem'}}>
              <a href="https://amzn.to/4cBybd4" target="_blank" rel="noopener noreferrer" style={{display: 'inline-block', background: '#1A1830', color: '#fff', fontWeight: 700, fontSize: '1.08rem', padding: '0.85rem 2.2rem', borderRadius: '2rem', textDecoration: 'none', boxShadow: '0 2px 8px -2px rgba(0,0,0,0.13)', transition: 'background 0.18s, box-shadow 0.18s', border: '1.5px solid #B8A88A', letterSpacing: '0.03em'}}>Ver pack de gafas en Amazon</a>
            </div>
          </div>
        </div>
      </section>

      <section className="nw-products container-main" id="nw-productos">
        <div className="nw-section-header">
          <div className="nw-section-eyebrow">selección curada · eclipse 2026</div>
          <h2>El regalo que convierte el eclipse en <em>una historia</em></h2>
        </div>
        <div className="nw-prod-grid" style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:16}}>
          {/* Producto ejemplo 1 */}
          <div className="nw-prod-card visible" data-cat="prepararse">
            <div className="nw-prod-img">
              <img src="/images/diario-observacion.jpg" alt="Cuaderno de observación astronómica" style={{width:'100%',height:'100%',objectFit:'cover'}} />
            </div>
            <div className="nw-prod-info">
              <div className="nw-prod-tag">prepararse</div>
              <div className="nw-prod-name">Cuaderno de observación astronómica</div>
              <div className="nw-prod-price">desde 8 €</div>
              <a className="nw-prod-add" href="https://amzn.to/4t1bO5w" target="_blank" rel="noopener noreferrer">ver opciones →</a>
            </div>
          </div>
          {/* Producto ejemplo 2 */}
          <div className="nw-prod-card visible" data-cat="prepararse">
            <div className="nw-prod-img">
              <img src="/images/linterna-frontal-eclipse.jpg" alt="Linterna frontal LED recargable" style={{width:'100%',height:'100%',objectFit:'cover'}} />
            </div>
            <div className="nw-prod-info">
              <div className="nw-prod-tag">prepararse</div>
              <div className="nw-prod-name">Linterna frontal LED recargable</div>
              <div className="nw-prod-price">desde 11 €</div>
              <a className="nw-prod-add" href="https://amzn.to/41ZUGlK" target="_blank" rel="noopener noreferrer">ver opciones →</a>
            </div>
          </div>
          {/* Producto ejemplo 3 */}
          <div className="nw-prod-card visible" data-cat="observar">
            <div className="nw-prod-img">
              <img src="/images/telescopio-iniciacion.jpg" alt="Telescopio de iniciación" style={{width:'100%',height:'100%',objectFit:'cover'}} />
            </div>
            <div className="nw-prod-info">
              <div className="nw-prod-tag">observar</div>
              <div className="nw-prod-name">Telescopio portátil de iniciación</div>
              <div className="nw-prod-price">desde 60 €</div>
              <a className="nw-prod-add" href="https://amzn.to/4mV6Rtu" target="_blank" rel="noopener noreferrer">ver opciones →</a>
            </div>
          </div>
        </div>
      </section>

      <div className="nw-solar-warning" style={{maxWidth:720, margin:'36px auto 0 auto', padding:'38px 36px 26px 36px', background:'var(--sand)', borderRadius:'1.1rem', boxShadow:'0 2px 12px -6px rgba(0,0,0,0.07)', border:'1.5px solid var(--gold)'}}>
        <div style={{fontSize:'1.13rem', fontWeight:'bold', color:'var(--ink)', marginBottom:'0.5em', textAlign:'center'}}>⚠️ ¡IMPORTANTE!</div>
        <div style={{fontSize:'1.13rem', color:'var(--ink2)', marginBottom:'0.5em', fontWeight:600, textAlign:'center'}}>Si vas a usar telescopio, prismáticos o cualquier óptica<br />¡también es imprescindible un filtro solar homologado!</div>
        <div style={{fontSize:'1.13rem', color:'var(--ink2)', marginBottom:'0.5em', fontWeight:400}}>Apuntar un telescopio al sol sin filtro específico puede causar ceguera permanente en segundos, incluso antes de que sientas dolor. El filtro debe colocarse siempre en la parte frontal del tubo, nunca en el ocular.</div>
        <div style={{fontSize:'1rem', color:'var(--ink2)', fontWeight:400, marginBottom:'0.7em'}}>Durante los minutos de totalidad sí puedes retirar el filtro — pero en cuanto reaparezca el primer destello de sol, vuélvelo a poner de inmediato.</div>
        <div style={{textAlign:'right', fontSize:'0.98rem', marginTop:'0.7em'}}>
          <a href="https://www.trioeclipses.es/salud" target="_blank" rel="noopener noreferrer" style={{color:'var(--ink2)', textDecoration:'underline', fontWeight:500}}>Cómo proteger tus ojos durante un eclipse</a>
          <span style={{color:'var(--ink3)', fontSize:'0.97em'}}> (Mº de Ciencia, Innovación y Universidades)</span>
        </div>
      </div>

      <div style={{height: 38}} />

      <section className="nw-profiles" style={{padding:'44px 40px', borderBottom:'0.5px solid var(--taupe)'}}>
        <div className="nw-section-header">
          <div className="nw-section-eyebrow">Hazlo bien · Hazlo seguro</div>
          <h2 style={{fontSize:'1.45rem', fontWeight:700, color:'var(--ink)', marginBottom:'1.2rem'}}>Recomendaciones para disfrutar el eclipse con seguridad</h2>
        </div>
        <div className="nw-safety-tips" style={{display:'flex', flexDirection:'column', gap:'1.5rem', maxWidth:700, margin:'0 auto'}}>
          <div style={{background:'var(--cream)', borderRadius:'1.1rem', boxShadow:'0 2px 12px -6px rgba(0,0,0,0.07)', border:'1.5px solid var(--gold)', padding:'1.3rem 1.4rem', fontSize:'1.13rem', color:'var(--ink2)'}}>
            <strong style={{color:'var(--ink)', fontWeight:700}}>Las gafas de eclipse no son gafas de sol normales.</strong> Para que sean seguras deben cumplir la norma ISO 12312-2. Comprueba que la certificación figure en la montura antes de usarlas. No uses gafas dañadas, rayadas o de más de tres años. Y recuerda: solo son válidas para mirar el sol directamente — no para conducir ni para ningún otro uso.
          </div>
          <div style={{background:'var(--cream)', borderRadius:'1.1rem', boxShadow:'0 2px 12px -6px rgba(0,0,0,0.07)', border:'1.5px solid var(--gold)', padding:'1.3rem 1.4rem', fontSize:'1.13rem', color:'var(--ink2)'}}>
            <strong style={{color:'var(--ink)', fontWeight:700}}>No apuntes la cámara de tu móvil al sol sin protección.</strong> El sensor puede dañarse, y si usas el visor en lugar de la pantalla, también tus ojos. Usa un adaptador con filtro solar o dispara "a ciegas" apuntando con cuidado. Durante la totalidad sí puedes fotografiar libremente.
          </div>
          <div style={{background:'var(--cream)', borderRadius:'1.1rem', boxShadow:'0 2px 12px -6px rgba(0,0,0,0.07)', border:'1.5px solid var(--gold)', padding:'1.3rem 1.4rem', fontSize:'1.13rem', color:'var(--ink2)'}}>
            <strong style={{color:'var(--ink)', fontWeight:700}}>El eclipse tendrá lugar al atardecer (≈20:30–21:30h).</strong> Si vas a un lugar abierto o a las afueras para verlo mejor, ten en cuenta que nada más terminar la totalidad caerá la noche rápidamente. Lleva linterna, ropa de abrigo (agosto en la montaña refresca) y comparte tu ubicación con alguien si vas a un sitio poco transitado.
          </div>
        </div>
      </section>

      {/* Lógica de cuenta atrás en React */}
      <CountdownScript />
    </div>
  );
}

// Componente para la lógica de cuenta atrás
function CountdownScript() {
  const [time, setTime] = useState({ d: '--', h: '--', m: '--', s: '--', note: 'No dejes que un descuido arruine esta ocasión tan especial', noteColor: undefined });
  useEffect(() => {
    function updateCountdown() {
      const target = new Date('2026-08-12T18:30:00+02:00');
      const now = new Date();
      const diff = target - now;
      if (diff <= 0) {
        setTime({ d: '0', h: '0', m: '0', s: '0', note: 'El eclipse ha comenzado. ¡A mirar al cielo!', noteColor: '#B8A88A' });
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      let note = 'No dejes que un descuido arruine esta ocasión tan especial';
      let noteColor;
      if (d <= 7) {
        note = 'Últimos días con entrega garantizada antes del eclipse.';
        noteColor = '#B8A88A';
      }
      setTime({ d, h, m, s, note, noteColor });
    }
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);
  useEffect(() => {
    // Actualiza los elementos del DOM si existen (para mantener compatibilidad con el HTML copiado)
    if (typeof document !== 'undefined') {
      const d = document.getElementById('cd-d');
      const h = document.getElementById('cd-h');
      const m = document.getElementById('cd-m');
      const s = document.getElementById('cd-s');
      const note = document.getElementById('nw-shipping-note');
      if (d) d.textContent = time.d;
      if (h) h.textContent = time.h;
      if (m) m.textContent = time.m;
      if (s) s.textContent = time.s;
      if (note) {
        note.textContent = time.note;
        note.style.color = time.noteColor || '';
      }
    }
  }, [time]);
  return null;
}
