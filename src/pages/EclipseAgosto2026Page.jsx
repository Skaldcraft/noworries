/* eslint-disable no-unused-vars, no-undef */

import '@/index.css';

export default function EclipseAgosto2026Page() {
  return (
    <div style={{width:'100%', minHeight:'100vh', background:'var(--cream)', margin:0, padding:0, overflowX:'hidden'}}>
      <iframe
        src="/eclipse-agosto-2026/index.html"
        title="Eclipse Agosto 2026"
        style={{
          width: '100%',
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
