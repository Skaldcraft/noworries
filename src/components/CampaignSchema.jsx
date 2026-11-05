/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { selectBanner, extractIcon, deriveCampaignSlug } from './SeasonalBanner';

const CANONICAL = 'https://noworries.gift';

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
    announcementLocation: { '@type': 'VirtualLocation', url: CANONICAL },
    datePosted: new Date().toISOString().split('T')[0],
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
      setSchema(buildCampaignSchema({ text: rest || selected.text, path: selected.path, endDate: selected.endDate }));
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
