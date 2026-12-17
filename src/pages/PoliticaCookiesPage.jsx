/* eslint-disable no-unused-vars */
import LegalPageLayout from '@/components/LegalPageLayout';

const sections = [
  {
    title: '1. Qué es una cookie',
    body: [
      'Una cookie es una pequeña cantidad de texto que se almacena en tu navegador cuando navegas por la mayoría de los sitios web.',
      'En esta web, la cookie técnica propia guarda tu elección de consentimiento. Las cookies analíticas solo pueden instalarse si aceptas esa categoría, a través de Google Tag Manager (GTM-PLFGPH3F); no se instalan cookies de marketing.'
    ]
  },
  {
    title: '2. Aceptación de cookies',
    body: [
      'Al acceder a noworries.gift por primera vez verás una advertencia informativa donde se solicita el consentimiento para la instalación de cookies.',
      'Solo si aceptas la categoría Analíticas se cargará Google Tag Manager (GTM-PLFGPH3F) y las herramientas de medición configuradas en su contenedor, que podrán instalar cookies analíticas. Actualmente no hay ninguna herramienta de marketing activa, por lo que aceptar esa categoría no instala ninguna cookie de marketing.',
      'El usuario puede aceptar, rechazar o configurar las cookies de forma granular.',
      'El simple hecho de seguir navegando no se considera consentimiento válido por sí solo.'
    ]
  },
  {
    title: '3. Tipos de cookies que utiliza esta web',
    body: [
      'noworries.gift utiliza una cookie técnica propia para guardar tu elección de consentimiento. Solo si aceptas la categoría Analíticas se cargará Google Tag Manager (GTM-PLFGPH3F) y las herramientas de medición configuradas en su contenedor, que podrán utilizar cookies analíticas; sin tu consentimiento no se carga Google Tag Manager. No se utilizan cookies de marketing. Los enlaces de afiliación llevan a sitios de terceros, como Amazon, que pueden utilizar sus propias cookies.'
    ]
  },
  {
    title: 'A. Cookies técnicas',
    body: [
      'La cookie técnica propia guarda tu elección de consentimiento para que no tengas que repetirla en cada visita.',
      'Estas cookies están exentas de consentimiento.'
    ]
  },
  {
    title: 'B. Cookies de afiliación',
    body: [
      'Al ser una web de afiliados, los enlaces de producto llevan a Amazon Services Europe.',
      'Estas cookies se instalan en tu navegador cuando haces clic en un enlace de producto para rastrear si finalmente realizas una compra y así poder atribuirnos la comisión correspondiente.',
      'Finalidad: gestión y seguimiento del programa de afiliados de Amazon.'
    ]
  },
  {
    title: 'C. Cookies de análisis y marketing',
    body: [
      'Solo si aceptas la categoría Analíticas se cargará Google Tag Manager (GTM-PLFGPH3F) y las herramientas de medición configuradas en su contenedor, que podrán instalar cookies analíticas. Actualmente no hay ninguna herramienta de marketing activa en esta web y no se instalan cookies de marketing.',
      'El banner mantiene las categorías «Analíticas» y «Marketing» para registrar tu preferencia; sin tu consentimiento para Analíticas no se carga Google Tag Manager.',
      'Si en el futuro se activa alguna herramienta de marketing, solo se cargará con tu consentimiento y esta política se actualizará para identificarla.'
    ]
  },
  {
    title: '4. ¿Se pueden eliminar las cookies?',
    body: [
      <>Sí. No solo eliminar, también bloquear, de forma general o particular para un dominio específico. Para eliminar las cookies de un sitio web, debes ir a la configuración de tu navegador: <a href="https://support.google.com/chrome/answer/95647?hl=es" target="_blank" rel="noreferrer noopener" className="text-[#1C1917] underline decoration-[#C8E63A] underline-offset-4 hover:text-[#228B22]">Google Chrome</a>, <a href="https://support.apple.com/es-es/guide/safari/sfri11471/mac" target="_blank" rel="noreferrer noopener" className="text-[#1C1917] underline decoration-[#C8E63A] underline-offset-4 hover:text-[#228B22]">Apple Safari</a> o <a href="https://support.mozilla.org/es/kb/Deshabilitar%20cookies%20de%20terceros" target="_blank" rel="noreferrer noopener" className="text-[#1C1917] underline decoration-[#C8E63A] underline-offset-4 hover:text-[#228B22]">Mozilla Firefox</a>.</>,
    ]
  },
  {
    title: '5. Más información',
    body: [
      <>Puedes consultar el reglamento sobre cookies publicado por la Agencia Española de Protección de Datos en su <a href="https://www.aepd.es/guias/guia-cookies.pdf" target="_blank" rel="noreferrer noopener" className="text-[#1C1917] underline decoration-[#C8E63A] underline-offset-4 hover:text-[#228B22]">Guía sobre el uso de las cookies</a>.</>,
      'Última actualización: 17 de diciembre de 2026.'
    ]
  }
];

function PoliticaCookiesPage() {
  return (
    <LegalPageLayout
      title="Política de cookies | noworries.gift"
      description="Política de cookies de noworries.gift con información sobre tipos de cookies, aceptación y eliminación."
      intro="Aquí explicamos qué cookies usamos, para qué sirven y cómo puedes gestionarlas."
      sections={sections}
    />
  );
}

export default PoliticaCookiesPage;
