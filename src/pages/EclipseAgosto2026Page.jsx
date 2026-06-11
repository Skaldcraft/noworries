import { Helmet } from 'react-helmet';
import eclipseHtml from '@/../public/eclipse-agosto-2026.html?raw';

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
