import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import eclipseHtml from '@/templates/eclipse-agosto-2026.html?raw';

function extractBody(html) {
  const headStyles = (html.match(/<style>[\s\S]*?<\/style>/gi) || []).join('\n');
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  if (!bodyMatch) return html;
  const content = bodyMatch[1];
  const clean = content.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<link[\s\S]*?>/gi, '').trim();
  return headStyles + '\n' + clean;
}

function extractTitle(html) {
  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
  return titleMatch ? titleMatch[1] : 'Eclipse Agosto 2026 · No Worries Gift';
}

function extractMeta(html) {
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"\s*\/?>/i);
  return descMatch ? descMatch[1] : '';
}

const bodyContent = extractBody(eclipseHtml);
const pageTitle = extractTitle(eclipseHtml);
const pageDescription = extractMeta(eclipseHtml);

export default function EclipseAgosto2026Page() {
  useEffect(() => {
    const target = new Date('2026-08-12T18:30:00+02:00');
    function updateCountdown() {
      const now = new Date();
      const diff = target - now;
      const cdD = document.getElementById('cd-d');
      const cdH = document.getElementById('cd-h');
      const cdM = document.getElementById('cd-m');
      const cdS = document.getElementById('cd-s');
      const note = document.getElementById('nw-shipping-note');
      if (!cdD || !cdH || !cdM || !cdS) return;
      if (diff <= 0) {
        cdD.textContent = '0';
        cdH.textContent = '0';
        cdM.textContent = '0';
        cdS.textContent = '0';
        if (note) note.textContent = 'El eclipse ha comenzado. ¡A mirar al cielo!';
        return;
      }
      cdD.textContent = Math.floor(diff / 86400000);
      cdH.textContent = Math.floor((diff % 86400000) / 3600000);
      cdM.textContent = Math.floor((diff % 3600000) / 60000);
      cdS.textContent = Math.floor((diff % 60000) / 1000);
      if (diff <= 7 * 86400000 && note) {
        note.textContent = 'Últimos días con entrega garantizada antes del eclipse.';
        note.style.color = '#B8A88A';
      }
    }
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    // filterProds se define en window para que los onclick inline del HTML funcionen
    window.filterProds = function (cat, btn) {
      document.querySelectorAll('.nw-prod-tab').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.nw-prod-card').forEach(c => {
        const cats = (c.dataset.cat || '').split(',').map(s => s.trim());
        if (cat === 'todos' || cats.includes(cat)) {
          c.classList.add('visible');
        } else {
          c.classList.remove('visible');
        }
      });
    };

    // Carrusel automático eclipse - bucle infinito real
    const carouselTrack = document.getElementById('eclipse-carousel-track');
    let carouselInterval;
    if (carouselTrack) {
      const carouselImgs = 6;
      const imgWidth = 320;
      const imgGap = 19.2;
      let carouselIndex = 0;
      function moveCarousel() {
        carouselIndex++;
        if (carouselIndex === carouselImgs) {
          const offset = -(carouselIndex * (imgWidth + imgGap));
          carouselTrack.style.transition = 'transform 0.7s cubic-bezier(.4,1.6,.6,1)';
          carouselTrack.style.transform = `translateX(${offset}px)`;
          setTimeout(() => {
            carouselTrack.style.transition = 'none';
            carouselIndex = 0;
            carouselTrack.style.transform = `translateX(0px)`;
            void carouselTrack.offsetWidth;
            carouselTrack.style.transition = 'transform 0.7s cubic-bezier(.4,1.6,.6,1)';
          }, 700);
          return;
        }
        const offset = -(carouselIndex * (imgWidth + imgGap));
        carouselTrack.style.transition = 'transform 0.7s cubic-bezier(.4,1.6,.6,1)';
        carouselTrack.style.transform = `translateX(${offset}px)`;
      }
      carouselInterval = setInterval(moveCarousel, 2600);
    }

    return () => {
      clearInterval(interval);
      clearInterval(carouselInterval);
      delete window.filterProds;
    };
  }, []);

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <link rel="canonical" href="https://noworries.gift/eclipse-agosto-2026" />
      </Helmet>
      <div className="eclipse-static-content" dangerouslySetInnerHTML={{ __html: bodyContent }} />
    </>
  );
}
