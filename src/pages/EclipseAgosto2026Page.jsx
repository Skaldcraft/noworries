import React, { useEffect, useState } from 'react';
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
      {/* HERO con fondo oscuro, imagen y estrellas */}
      <section className="nw-hero" style={{background: 'var(--night)', padding: '44px 40px 40px', position: 'relative', overflow: 'hidden', textAlign: 'center'}}>
        {/* Imagen de cabecera */}
        <img src="/images/gafas-eclipse-0.png" alt="Gafas eclipse homologadas" style={{position:'absolute', top:0, left:0, width:'100%', height:'100%', objectFit:'cover', opacity:0.13, zIndex:0, pointerEvents:'none'}} />
        {/* Estrellas decorativas */}
        <svg className="nw-stars" width="100%" height="100%" style={{position:'absolute', inset:0, zIndex:1, pointerEvents:'none'}} viewBox="0 0 1100 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="100" cy="60" r="1.5" fill="#E8E0CC" opacity="0.7"/>
          <circle cx="300" cy="120" r="1.2" fill="#E8E0CC" opacity="0.5"/>
          <circle cx="900" cy="80" r="1.7" fill="#E8E0CC" opacity="0.7"/>
          <circle cx="700" cy="200" r="1.1" fill="#E8E0CC" opacity="0.4"/>
          <circle cx="500" cy="50" r="1.3" fill="#E8E0CC" opacity="0.6"/>
        </svg>
        <div style={{position:'relative', zIndex:2}}>
          <div className="nw-badge" style={{fontSize:'2.1rem', padding:'10px 32px', marginBottom:'24px', color:'var(--gold)', border:'0.5px solid var(--gold)', display:'inline-block'}}>12 · agosto · 2026</div>
          <p className="nw-hero-sup" style={{fontSize:'12px', color:'var(--star)', letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:'14px', opacity:0.6}}>Eclipse solar sobre España</p>
          <h1 style={{fontFamily: 'Playfair Display, Georgia, serif', fontSize:38, fontWeight:400, lineHeight:1.2, color:'#F5F2EB', marginBottom:8}}>Un instante de conmoción<br /><em style={{fontStyle:'italic', color:'var(--gold)'}}>¿Con quién quieres vivirlo?</em></h1>
          <p className="nw-hero-sub" style={{fontSize:'14px', color:'var(--star)', opacity:0.65, lineHeight:1.5, maxWidth:380, margin:'0 auto 28px', fontFamily:'Georgia, serif', fontWeight:400}}>Algunos momentos no avisan. Este sí. Tienes fecha, tienes hora y tienes la persona perfecta en mente. Solo te falta el regalo.</p>
          <div className="nw-hero-ctas" style={{display:'flex', alignItems:'center', justifyContent:'center', gap:4, flexWrap:'wrap'}}>
            <a href="#nw-productos" className="nw-cta-primary" style={{display:'inline-block', background:'var(--cream)', color:'var(--ink)', fontFamily:'Georgia, serif', fontSize:12, letterSpacing:'0.1em', textTransform:'lowercase', padding:'13px 32px', border:'none', cursor:'pointer', margin:'0 auto'}}>ver la selección</a>
          </div>
        </div>
      </section>
      {/* Cuenta atrás visual fiel al original */}
      <section className="nw-countdown" id="nw-countdown-section" style={{background:'var(--sand)', padding:'20px 40px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:20, borderBottom:'0.5px solid var(--taupe)', flexWrap:'wrap'}}>
        <div>
          <div className="nw-countdown-label" style={{fontSize:11, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--ink3)'}}>Cuenta atrás para el eclipse</div>
        </div>
        <div className="nw-countdown-numbers" style={{display:'flex', gap:20, alignItems:'baseline'}}>
          <div className="nw-cd-unit" style={{textAlign:'center'}}>
            <div className="nw-cd-num" id="cd-d" style={{fontSize:28, fontWeight:500, color:'var(--ink)', lineHeight:1}}>--</div>
            <div className="nw-cd-lbl" style={{fontSize:10, color:'var(--ink3)', letterSpacing:'0.08em', textTransform:'lowercase'}}>días</div>
          </div>
          <div className="nw-cd-sep" style={{fontSize:20, color:'var(--taupe)', paddingBottom:4}}>·</div>
          <div className="nw-cd-unit" style={{textAlign:'center'}}>
            <div className="nw-cd-num" id="cd-h" style={{fontSize:28, fontWeight:500, color:'var(--ink)', lineHeight:1}}>--</div>
            <div className="nw-cd-lbl" style={{fontSize:10, color:'var(--ink3)', letterSpacing:'0.08em', textTransform:'lowercase'}}>horas</div>
          </div>
          <div className="nw-cd-sep" style={{fontSize:20, color:'var(--taupe)', paddingBottom:4}}>·</div>
          <div className="nw-cd-unit" style={{textAlign:'center'}}>
            <div className="nw-cd-num" id="cd-m" style={{fontSize:28, fontWeight:500, color:'var(--ink)', lineHeight:1}}>--</div>
            <div className="nw-cd-lbl" style={{fontSize:10, color:'var(--ink3)', letterSpacing:'0.08em', textTransform:'lowercase'}}>min</div>
          </div>
          <div className="nw-cd-sep" style={{fontSize:20, color:'var(--taupe)', paddingBottom:4}}>·</div>
          <div className="nw-cd-unit" style={{textAlign:'center'}}>
            <div className="nw-cd-num" id="cd-s" style={{fontSize:28, fontWeight:500, color:'var(--ink)', lineHeight:1}}>--</div>
            <div className="nw-cd-lbl" style={{fontSize:10, color:'var(--ink3)', letterSpacing:'0.08em', textTransform:'lowercase'}}>seg</div>
          </div>
        </div>
        <div className="nw-shipping-note" id="nw-shipping-note" style={{fontSize:12, color:'var(--ink2)', fontStyle:'italic', fontFamily:'Georgia, serif'}}>No dejes que un descuido arruine esta ocasión tan especial</div>
      </section>

      <section className="nw-countdown" id="nw-countdown-section" style={{marginTop: 24}}>
        <div>
          <div className="nw-countdown-label">Cuenta atrás para el eclipse</div>
        </div>
        <div className="nw-countdown-numbers" style={{display:'flex', gap:20, alignItems:'baseline'}}>
          <div className="nw-cd-unit">
            <div className="nw-cd-num" id="cd-d">--</div>
            <div className="nw-cd-lbl">días</div>
          </div>
          <div className="nw-cd-sep">·</div>
          <div className="nw-cd-unit">
            <div className="nw-cd-num" id="cd-h">--</div>
            <div className="nw-cd-lbl">horas</div>
          </div>
          <div className="nw-cd-sep">·</div>
          <div className="nw-cd-unit">
            <div className="nw-cd-num" id="cd-m">--</div>
            <div className="nw-cd-lbl">min</div>
          </div>
          <div className="nw-cd-sep">·</div>
          <div className="nw-cd-unit">
            <div className="nw-cd-num" id="cd-s">--</div>
            <div className="nw-cd-lbl">seg</div>
          </div>
        </div>
        <div className="nw-shipping-note" id="nw-shipping-note">No dejes que un descuido arruine esta ocasión tan especial</div>
      </section>

      <hr style={{border: 'none', borderTop: '1.5px solid var(--taupe)', margin: '0 0 24px 0'}} />
      <section className="nw-context" style={{maxWidth:780, margin:'0 auto', padding:'32px 40px', borderBottom:'0.5px solid var(--taupe)', display:'block'}}>
        <div className="nw-context-text" style={{textAlign:'center', marginBottom:24}}>
          <h2 style={{fontSize:'2rem', fontWeight:700}}>No te quedes en la periferia, ve al <em>epicentro</em>.</h2>
          <p style={{fontSize:'1rem', fontWeight:500}}>El 12 de agosto de 2026, la Luna se interpondrá entre la Tierra y el Sol y oscurecerá parte<br />del cielo español durante apenas dos minutos. No tienes que ser astrónomo para sentirlo.<br /> Solo estar con la persona o personas adecuadas.</p>
        </div>
        <div className="nw-fact-cards">
          <div className="nw-fact-card">
            <div className="nw-fact-card-num">I</div>
            <div className="nw-fact-card-text">
              <strong>Visible desde toda España</strong>
              <span style={{fontWeight:400}}>22 capitales de provincia, entre ellas Bilbao, Oviedo, Valencia o Palma.</span>
            </div>
          </div>
          <div className="nw-fact-card">
            <div className="nw-fact-card-num">II</div>
            <div className="nw-fact-card-text">
              <strong>Duración aproximada</strong>
              <div className="nw-fact-highlight">Entre 1m 30s y 2m · De las 20:30 a las 21:30h</div>
              <span className="nw-fact-detail" style={{fontWeight:400}}>Comenzará por el norte (A Coruña) y terminará por el este (Mallorca). El eclipse parcial arrancará sobre las 17:30 en la Península.</span>
            </div>
          </div>
          <div className="nw-fact-card">
            <div className="nw-fact-card-num">III</div>
            <div className="nw-fact-card-text">
              <strong>Una gran racha</strong>
              <span style={{fontWeight:400}}>La Península vivirá una racha histórica de tres eclipses solares consecutivos: dos totales (2026 y 2027) y uno anular (2028), pero el del próximo agosto será el más destacado.</span>
            </div>
          </div>
        </div>
      </section>
      <hr style={{border: 'none', borderTop: '1.5px solid var(--taupe)', margin: '0 0 24px 0'}} />

      <section className="nw-eclipse-glasses" style={{background: 'var(--sand)', borderBottom: '0.5px solid var(--taupe)', padding: '32px 0 24px 0'}}>
        <div className="container-main" style={{padding: '0 16px'}}>
          <h2 style={{fontSize: '1.45rem', fontFamily: 'Playfair Display, serif', fontWeight: 700, color: 'var(--ink)', marginBottom: '0.8rem', textAlign: 'center'}}>Protege tu vista y vive el eclipse con seguridad</h2>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.8rem', marginBottom: '0.8rem'}}>
            <div style={{display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '1.7rem', flexWrap: 'wrap', border: '1.5px solid var(--gold)', borderRadius: '1.1rem', boxShadow: '0 4px 24px -8px rgba(0,0,0,0.10)', padding: '1.2rem 1.3rem', background: 'var(--cream)', marginBottom: '0.5rem'}}>
              <a href="https://amzn.to/4cBybd4" target="_blank" rel="noopener noreferrer" style={{display: 'block'}}>
                <img src="/images/gafas-eclipse-0.png" alt="Gafas eclipse homologadas" style={{width: 300, maxWidth: '95vw', height: 'auto', borderRadius: '0.9rem', boxShadow: '0 6px 32px -6px rgba(0,0,0,0.16)', display: 'block', transition: 'transform 0.25s cubic-bezier(.4,1.6,.6,1), box-shadow 0.18s', cursor: 'pointer'}} loading="lazy" />
              </a>
              <div style={{maxWidth: 370, textAlign: 'left'}}>
                <div style={{fontWeight: 'bold', fontSize: '1.09rem', color: 'var(--ink2)', marginBottom: '0.38rem'}}><a href="https://amzn.to/4cBybd4" target="_blank" rel="noopener noreferrer" style={{textDecoration: 'underline', color: 'inherit'}}>Gafas Helioclipse para observación de eclipses solares</a></div>
                <div style={{fontSize: '1.04rem', color: 'var(--ink2)'}}>Paquete de 12 unidades. Homologadas con el estándar internacional ISO 12312-2 y reguladas por la Comunidad Europea (CE).</div>
              </div>
            </div>
            <p style={{fontSize: '0.92rem', color: 'var(--ink2)', fontStyle: 'italic', fontFamily: 'Georgia, serif', maxWidth: 560, textAlign: 'center', margin: '0 0 0.6rem 0'}}>Las gafas de sol normales no protegen frente a la radiación solar.<br />Solo son seguras las certificadas ISO 12312-2.</p>
            <ul style={{listStyle: 'none', padding: 0, margin: '0 0 1.2rem 0', display: 'flex', flexWrap: 'wrap', gap: '1.2rem', justifyContent: 'center'}}>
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
