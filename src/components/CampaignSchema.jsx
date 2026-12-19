/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { selectBanner, extractIcon, deriveCampaignSlug } from './SeasonalBanner';

const CANONICAL = 'https://noworries.gift';

// Fecha local en formato YYYY-MM-DD sin desplazamiento por zona horaria.
function formatLocalDate(date) {
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

function buildCampaignSchema(banner) {
  if (!banner || !banner.text) return null;
  const name = deriveCampaignSlug(banner.text, banner.path)
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const url = `${CANONICAL}${banner.path}`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SpecialAnnouncement',
    name,
    text: banner.text,
    url,
    // datePosted es el inicio real de la ventana de la campaña
    // (banner-schedule / selectBanner), no el día de la visita.
    // Sin fecha de inicio conocida se omite en vez de inventarla.
    ...(banner.startDate ? { datePosted: formatLocalDate(banner.startDate) } : {}),
    category: 'https://www.wikidata.org/wiki/Q11424',
  };
  if (banner.endDate) {
    schema.expires = banner.endDate.toISOString();
  }
  return schema;
}

function CampaignSchema() {
  const [schema, setSchema] = useState(null);

  useEffect(() => {
    const selected = selectBanner(new Date());
    if (selected) {
      const { icon: _icon, rest } = extractIcon(selected.text);
      setSchema(buildCampaignSchema({ text: rest || selected.text, path: selected.path, startDate: selected.startDate, endDate: selected.endDate }));
    }
  }, []);

  if (!schema) return null;

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

export default CampaignSchema;
