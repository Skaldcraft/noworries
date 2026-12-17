/* eslint-disable no-unused-vars */
import LegalPageLayout from '@/components/LegalPageLayout';

const sections = [
  {
    title: '1. Responsable y alcance',
    body: [
      'El responsable de esta web es Ángel González Palenzuela, titular de noworries.gift. Puedes consultar sus datos de identificación y contacto en el aviso legal y en la política de privacidad.',
      'Esta política explica qué cookies y tecnologías parecidas se usan en noworries.gift, para qué sirven, cuánto duran y cómo puedes aceptarlas, rechazarlas o cambiar tu elección en cualquier momento.'
    ]
  },
  {
    title: '2. Qué es una cookie',
    body: [
      'Una cookie es un pequeño archivo de texto que una web guarda en tu navegador. Puede servir para recordar una elección tuya, mantener el funcionamiento de la web o medir visitas.',
      'En noworries.gift hay una cookie técnica propia que guarda tu elección de consentimiento. Las cookies analíticas de Google solo pueden instalarse si aceptas esa categoría. No hay ninguna herramienta de marketing activa.'
    ]
  },
  {
    title: '3. Categorías y consentimiento',
    body: [
      'Necesarias: siempre activas. Guardan tu elección de consentimiento y permiten que la web funcione con normalidad. Están exentas de consentimiento conforme al artículo 22.2 de la Ley 34/2002, de servicios de la sociedad de la información (LSSI).',
      'Analíticas: solo se activan si las aceptas. En ese caso se carga Google Tag Manager (GTM-PLFGPH3F) y, a través de su contenedor, Google Analytics 4 (G-NTXV4LLQK8). Sin tu consentimiento, Google Tag Manager no se carga y no se instalan cookies analíticas.',
      'Marketing: la categoría aparece en el panel de configuración, pero actualmente no hay ninguna herramienta de marketing activa, así que aceptar esa categoría no instala ninguna cookie de marketing. Si en el futuro se activa alguna herramienta de este tipo, esta política se actualizará y se pedirá tu consentimiento antes de instalarla.',
      'Puedes aceptar todas las categorías, rechazar las que no son necesarias o configurarlas una a una. Seguir navegando no cuenta como consentimiento. La base jurídica de las cookies analíticas es tu consentimiento (artículo 6.1.a del Reglamento General de Protección de Datos, RGPD, y artículo 22.2 de la LSSI).'
    ]
  },
  {
    title: '4. Cookies que utiliza esta web',
    body: [
      'cookiealert_consent — Cookie técnica propia de noworries.gift. Guarda las categorías que has aceptado o rechazado para no volver a preguntarte en cada visita. Duración: 90 días. Base jurídica: exenta de consentimiento por ser técnica.',
      '_ga — Cookie analítica de Google (Google Analytics 4). Distingue visitantes mediante un identificador para elaborar estadísticas de uso de la web. Duración: hasta 2 años. Solo se instala si aceptas la categoría Analíticas.',
      '_ga_* (con el sufijo de la propiedad de medición) — Cookie analítica de Google (Google Analytics 4). Mantiene el estado de la sesión de medición. Duración: hasta 2 años. Solo se instala si aceptas la categoría Analíticas.',
      'Marketing — No se instala ninguna cookie de marketing, porque no hay ninguna herramienta de marketing activa.'
    ]
  },
  {
    title: '5. Terceros: Google y Amazon',
    body: [
      'Si aceptas las cookies analíticas, Google actúa como proveedor de la medición (Google Tag Manager y Google Analytics 4) y puede tratar datos de uso de la web, como páginas visitadas o identificadores de cookie, conforme a su propia política de privacidad: https://policies.google.com/privacy.',
      'noworries.gift participa en el programa de afiliados de Amazon. Los enlaces de afiliación llevan a amazon.es u otros sitios de Amazon, que son webs de terceros: al salir de noworries.gift, Amazon puede instalar sus propias cookies en su dominio, conforme a su política de cookies. Esas cookies no las instala ni las controla noworries.gift.'
    ]
  },
  {
    title: '6. Cómo cambiar o retirar tu consentimiento',
    body: [
      'Puedes cambiar tu elección en cualquier momento con el botón «Gestionar cookies», visible en la web. Al pulsarlo se abre de nuevo el panel de configuración, donde puedes activar o desactivar las categorías Analíticas y Marketing y guardar la nueva elección.',
      'Retirar el consentimiento es tan fácil como darlo y no afecta a la licitud del tratamiento realizado antes de retirarlo. Si desactivas las cookies analíticas, dejarán de cargarse en tus siguientes visitas; las cookies ya guardadas en tu navegador puedes borrarlas desde los ajustes de tu navegador.',
      'Tu elección se guarda durante 90 días. Pasado ese plazo, la cookie cookiealert_consent caduca y la web te volverá a preguntar.',
      'También puedes bloquear o borrar cookies desde la configuración de tu navegador (Chrome, Firefox, Safari, Edge, etc.). Si bloqueas la cookie técnica de consentimiento, la web te pedirá tu elección en cada visita.'
    ]
  },
  {
    title: '7. Tus derechos',
    body: [
      'Sobre los datos personales tratados mediante cookies puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad, así como retirar tu consentimiento, tal como se explica en la política de privacidad de esta web.',
      'Si consideras que tu derecho a la protección de datos no ha quedado atendido, puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).'
    ]
  },
  {
    title: '8. Actualización de esta política',
    body: [
      'Esta política se actualizará cuando cambien las cookies o las herramientas utilizadas en la web. La fecha de la última actualización figura al principio de esta página.'
    ]
  }
];

function PoliticaCookiesPage() {
  return (
    <LegalPageLayout
      title="Política de cookies | noworries.gift"
      description="Política de cookies de noworries.gift: cookie técnica de consentimiento, cookies analíticas de Google Analytics 4 solo con tu consentimiento, sin cookies de marketing y cómo cambiar tu elección."
      intro="Última actualización: 17 de diciembre de 2026."
      sections={sections}
    />
  );
}

export default PoliticaCookiesPage;
